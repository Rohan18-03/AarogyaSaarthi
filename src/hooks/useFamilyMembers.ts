import { useState, useCallback, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

export interface FamilyMember {
  id: string;
  patient_id: string;
  name: string;
  relationship: "spouse" | "parent" | "child" | "sibling" | "other";
  phone?: string;
  health_id?: string;
  blood_group?: string;
  allergies?: string[];
  chronic_conditions?: string[];
  created_at: string;
  updated_at: string;
}

// Demo mode flag - set to true to use mock data
const DEMO_MODE = true;

const DEMO_FAMILY_MEMBERS: FamilyMember[] = [
  {
    id: "demo-fam-001",
    patient_id: "demo-patient-001",
    name: "Sarah Patient",
    relationship: "spouse",
    phone: "+91-98765-43210",
    health_id: "HID-2024-001235",
    blood_group: "O+",
    allergies: ["Penicillin"],
    chronic_conditions: ["Hypertension"],
    created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "demo-fam-002",
    patient_id: "demo-patient-001",
    name: "Tom Patient",
    relationship: "child",
    phone: "+91-87654-32109",
    health_id: "HID-2024-001236",
    blood_group: "B+",
    allergies: [],
    chronic_conditions: [],
    created_at: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date().toISOString(),
  },
];

export const useFamilyMembers = () => {
  const { user } = useAuth();
  const { toast } = useToast();

  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Fetch family members
  const fetchFamilyMembers = useCallback(async () => {
    if (!user?.id) return;

    setIsLoading(true);
    try {
      // Demo mode: return mock data
      if (DEMO_MODE) {
        setMembers(DEMO_FAMILY_MEMBERS);
        return;
      }

      const { data, error } = await supabase
        .from("family_members")
        .select("*")
        .eq("patient_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setMembers(data || []);
    } catch (err) {
      console.error("Error fetching family members:", err);
      toast({
        title: "Error",
        description: "Failed to load family members",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [user?.id, toast]);

  // Add family member
  const addFamilyMember = useCallback(
    async (memberData: Omit<FamilyMember, "id" | "patient_id" | "created_at" | "updated_at">) => {
      if (!user?.id) return;

      try {
        // Demo mode: add to local state
        if (DEMO_MODE) {
          const newMember: FamilyMember = {
            ...memberData,
            id: `demo-fam-${Date.now()}`,
            patient_id: user.id,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          };
          setMembers((prev) => [newMember, ...prev]);
          toast({
            title: "Success",
            description: "Family member added successfully",
          });
          return newMember;
        }

        const { data, error } = await supabase
          .from("family_members")
          .insert({
            patient_id: user.id,
            ...memberData,
          })
          .select()
          .single();

        if (error) throw error;

        setMembers((prev) => [data, ...prev]);
        toast({
          title: "Success",
          description: "Family member added successfully",
        });
        return data;
      } catch (err) {
        console.error("Error adding family member:", err);
        toast({
          title: "Error",
          description: "Failed to add family member",
          variant: "destructive",
        });
      }
    },
    [user?.id, toast]
  );

  // Update family member
  const updateFamilyMember = useCallback(
    async (memberId: string, memberData: Partial<FamilyMember>) => {
      if (!user?.id) return;

      try {
        // Demo mode: update local state
        if (DEMO_MODE) {
          setMembers((prev) =>
            prev.map((m) =>
              m.id === memberId
                ? { ...m, ...memberData, updated_at: new Date().toISOString() }
                : m
            )
          );
          toast({
            title: "Success",
            description: "Family member updated successfully",
          });
          return;
        }

        const { error } = await supabase
          .from("family_members")
          .update(memberData)
          .eq("id", memberId)
          .eq("patient_id", user.id);

        if (error) throw error;

        setMembers((prev) =>
          prev.map((m) =>
            m.id === memberId
              ? { ...m, ...memberData, updated_at: new Date().toISOString() }
              : m
          )
        );
        toast({
          title: "Success",
          description: "Family member updated successfully",
        });
      } catch (err) {
        console.error("Error updating family member:", err);
        toast({
          title: "Error",
          description: "Failed to update family member",
          variant: "destructive",
        });
      }
    },
    [user?.id, toast]
  );

  // Delete family member
  const deleteFamilyMember = useCallback(
    async (memberId: string) => {
      if (!user?.id) return;

      try {
        // Demo mode: remove from local state
        if (DEMO_MODE) {
          setMembers((prev) => prev.filter((m) => m.id !== memberId));
          toast({
            title: "Success",
            description: "Family member removed successfully",
          });
          return;
        }

        const { error } = await supabase
          .from("family_members")
          .delete()
          .eq("id", memberId)
          .eq("patient_id", user.id);

        if (error) throw error;

        setMembers((prev) => prev.filter((m) => m.id !== memberId));
        toast({
          title: "Success",
          description: "Family member removed successfully",
        });
      } catch (err) {
        console.error("Error deleting family member:", err);
        toast({
          title: "Error",
          description: "Failed to remove family member",
          variant: "destructive",
        });
      }
    },
    [user?.id, toast]
  );

  useEffect(() => {
    fetchFamilyMembers();
  }, [fetchFamilyMembers]);

  return {
    members,
    isLoading,
    addFamilyMember,
    updateFamilyMember,
    deleteFamilyMember,
    fetchFamilyMembers,
  };
};
