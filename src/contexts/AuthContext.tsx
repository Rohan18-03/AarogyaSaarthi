import React, { createContext, useContext, useState, useCallback, ReactNode, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { User as SupabaseUser, Session } from '@supabase/supabase-js';

// Define role type to match database enum
export type UserRole = 'patient' | 'doctor' | 'pharmacy' | 'admin';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  phone?: string;
  healthId?: string;
  createdAt: Date;
}

interface AuthContextType {
  user: User | null;
  supabaseUser: SupabaseUser | null;
  session: Session | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  selectedRole: UserRole | null;
  setSelectedRole: (role: UserRole | null) => void;
  login: (email: string, password: string, role: UserRole) => Promise<boolean>;
  signup: (data: SignupData) => Promise<boolean>;
  logout: () => Promise<void>;
}

interface SignupData {
  email: string;
  password: string;
  name: string;
  phone: string;
  role: UserRole;
  additionalData?: Record<string, string>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [supabaseUser, setSupabaseUser] = useState<SupabaseUser | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch user profile and role from database
  const fetchUserData = useCallback(async (userId: string): Promise<User | null> => {
    try {
      // Fetch profile
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      if (profileError) {
        console.error('Error fetching profile:', profileError);
        return null;
      }

      // Fetch role
      const { data: roleData, error: roleError } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', userId)
        .maybeSingle();

      if (roleError) {
        console.error('Error fetching role:', roleError);
        return null;
      }

      if (!profile || !roleData) {
        return null;
      }

      return {
        id: userId,
        email: profile.email,
        name: profile.name,
        role: roleData.role as UserRole,
        phone: profile.phone || undefined,
        healthId: profile.health_id || undefined,
        createdAt: new Date(profile.created_at),
      };
    } catch (error) {
      console.error('Error in fetchUserData:', error);
      return null;
    }
  }, []);

  // Set up auth state listener
  useEffect(() => {
    // Set up auth state change listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, currentSession) => {
        setSession(currentSession);
        setSupabaseUser(currentSession?.user ?? null);

        if (currentSession?.user) {
          // Use setTimeout to prevent potential race conditions with Supabase
          setTimeout(async () => {
            const userData = await fetchUserData(currentSession.user.id);
            setUser(userData);
            if (userData) {
              setSelectedRole(userData.role);
            }
            setIsLoading(false);
          }, 0);
        } else {
          setUser(null);
          setIsLoading(false);
        }
      }
    );

    // THEN check for existing session
    supabase.auth.getSession().then(({ data: { session: existingSession } }) => {
      if (existingSession?.user) {
        setSession(existingSession);
        setSupabaseUser(existingSession.user);
        fetchUserData(existingSession.user.id).then((userData) => {
          setUser(userData);
          if (userData) {
            setSelectedRole(userData.role);
          }
          setIsLoading(false);
        });
      } else {
        setIsLoading(false);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [fetchUserData]);

  const login = useCallback(async (email: string, password: string, role: UserRole): Promise<boolean> => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error('Login error:', error);
        return false;
      }

      if (data.user) {
        // Verify user has the correct role
        const { data: roleData, error: roleError } = await supabase
          .from('user_roles')
          .select('role')
          .eq('user_id', data.user.id)
          .maybeSingle();

        if (roleError || !roleData) {
          console.error('Role verification error:', roleError);
          await supabase.auth.signOut();
          return false;
        }

        if (roleData.role !== role) {
          console.error('Role mismatch: expected', role, 'got', roleData.role);
          await supabase.auth.signOut();
          return false;
        }

        return true;
      }

      return false;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  }, []);

  const signup = useCallback(async (data: SignupData): Promise<boolean> => {
    try {
      // Sign up with Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          emailRedirectTo: window.location.origin,
        },
      });

      if (authError) {
        console.error('Signup error:', authError);
        return false;
      }

      if (!authData.user) {
        console.error('No user returned from signup');
        return false;
      }

      const userId = authData.user.id;

      // Generate health ID for patients
      let healthId: string | null = null;
      if (data.role === 'patient') {
        const { data: healthIdData, error: healthIdError } = await supabase
          .rpc('generate_health_id');
        
        if (!healthIdError && healthIdData) {
          healthId = healthIdData;
        }
      }

      // Create profile
      const { error: profileError } = await supabase
        .from('profiles')
        .insert({
          user_id: userId,
          email: data.email,
          name: data.name,
          phone: data.phone,
          health_id: healthId,
          specialization: data.additionalData?.specialization || null,
          license_number: data.additionalData?.licenseNumber || null,
          hospital_name: data.additionalData?.hospitalName || null,
          pharmacy_name: data.additionalData?.pharmacyName || null,
          address: data.additionalData?.address || null,
        });

      if (profileError) {
        console.error('Profile creation error:', profileError);
        // Clean up: delete the auth user if profile creation fails
        return false;
      }

      // Create user role
      const { error: roleError } = await supabase
        .from('user_roles')
        .insert({
          user_id: userId,
          role: data.role,
        });

      if (roleError) {
        console.error('Role creation error:', roleError);
        return false;
      }

      // Create empty emergency data for patients
      if (data.role === 'patient') {
        await supabase
          .from('emergency_data')
          .insert({
            patient_id: userId,
          });
      }

      return true;
    } catch (error) {
      console.error('Signup error:', error);
      return false;
    }
  }, []);

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSupabaseUser(null);
    setSession(null);
    setSelectedRole(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        supabaseUser,
        session,
        isAuthenticated: !!session && !!user,
        isLoading,
        selectedRole,
        setSelectedRole,
        login,
        signup,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
