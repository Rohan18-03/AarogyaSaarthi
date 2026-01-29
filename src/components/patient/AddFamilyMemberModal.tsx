import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import type { FamilyMember } from "@/hooks/useFamilyMembers";

interface AddFamilyMemberModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (memberData: Omit<FamilyMember, "id" | "patient_id" | "created_at" | "updated_at">) => Promise<void>;
  editingMember?: FamilyMember | null;
  onUpdate?: (memberId: string, memberData: Partial<FamilyMember>) => Promise<void>;
}

const AddFamilyMemberModal: React.FC<AddFamilyMemberModalProps> = ({
  open,
  onClose,
  onSave,
  editingMember,
  onUpdate,
}) => {
  const [formData, setFormData] = useState<{
    name: string;
    relationship: "spouse" | "parent" | "child" | "sibling" | "other";
    phone: string;
    health_id: string;
    blood_group: string;
    allergies: string;
    chronic_conditions: string;
  }>({
    name: "",
    relationship: "spouse",
    phone: "",
    health_id: "",
    blood_group: "",
    allergies: "",
    chronic_conditions: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (editingMember) {
      setFormData({
        name: editingMember.name || "",
        relationship: (editingMember.relationship as "spouse" | "parent" | "child" | "sibling" | "other") || "spouse",
        phone: editingMember.phone || "",
        health_id: editingMember.health_id || "",
        blood_group: editingMember.blood_group || "",
        allergies: editingMember.allergies?.join(", ") || "",
        chronic_conditions: editingMember.chronic_conditions?.join(", ") || "",
      });
    } else {
      setFormData({
        name: "",
        relationship: "spouse",
        phone: "",
        health_id: "",
        blood_group: "",
        allergies: "",
        chronic_conditions: "",
      });
    }
  }, [editingMember, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      alert("Please enter family member name");
      return;
    }

    setIsSubmitting(true);
    try {
      const memberData = {
        name: formData.name.trim(),
        relationship: formData.relationship,
        phone: formData.phone || undefined,
        health_id: formData.health_id || undefined,
        blood_group: formData.blood_group || undefined,
        allergies: formData.allergies
          ? formData.allergies.split(",").map((a) => a.trim())
          : undefined,
        chronic_conditions: formData.chronic_conditions
          ? formData.chronic_conditions.split(",").map((c) => c.trim())
          : undefined,
      };

      if (editingMember && onUpdate) {
        await onUpdate(editingMember.id, memberData);
      } else {
        await onSave(memberData);
      }

      onClose();
    } catch (err) {
      console.error("Error saving family member:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(newOpen) => !newOpen && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {editingMember ? "Edit Family Member" : "Add Family Member"}
          </DialogTitle>
          <DialogDescription>
            {editingMember
              ? "Update family member details"
              : "Add a new family member to your profile"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name */}
          <div className="space-y-2">
            <Label htmlFor="name" className="text-sm font-medium">
              Name *
            </Label>
            <Input
              id="name"
              placeholder="Enter full name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="h-9"
            />
          </div>

          {/* Relationship */}
          <div className="space-y-2">
            <Label htmlFor="relationship" className="text-sm font-medium">
              Relationship *
            </Label>
            <Select
              value={formData.relationship}
              onValueChange={(value) =>
                setFormData({
                  ...formData,
                  relationship: value as "spouse" | "parent" | "child" | "sibling" | "other",
                })
              }
            >
              <SelectTrigger id="relationship" className="h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="spouse">Spouse</SelectItem>
                <SelectItem value="parent">Parent</SelectItem>
                <SelectItem value="child">Child</SelectItem>
                <SelectItem value="sibling">Sibling</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Phone */}
          <div className="space-y-2">
            <Label htmlFor="phone" className="text-sm font-medium">
              Phone Number
            </Label>
            <Input
              id="phone"
              placeholder="+91-98765-43210"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="h-9"
            />
          </div>

          {/* Health ID */}
          <div className="space-y-2">
            <Label htmlFor="health_id" className="text-sm font-medium">
              Health ID
            </Label>
            <Input
              id="health_id"
              placeholder="HID-2024-001235"
              value={formData.health_id}
              onChange={(e) => setFormData({ ...formData, health_id: e.target.value })}
              className="h-9"
            />
          </div>

          {/* Blood Group */}
          <div className="space-y-2">
            <Label htmlFor="blood_group" className="text-sm font-medium">
              Blood Group
            </Label>
            <Select
              value={formData.blood_group}
              onValueChange={(value) =>
                setFormData({ ...formData, blood_group: value })
              }
            >
              <SelectTrigger id="blood_group" className="h-9">
                <SelectValue placeholder="Select blood group" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="O+">O+</SelectItem>
                <SelectItem value="O-">O-</SelectItem>
                <SelectItem value="A+">A+</SelectItem>
                <SelectItem value="A-">A-</SelectItem>
                <SelectItem value="B+">B+</SelectItem>
                <SelectItem value="B-">B-</SelectItem>
                <SelectItem value="AB+">AB+</SelectItem>
                <SelectItem value="AB-">AB-</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Allergies */}
          <div className="space-y-2">
            <Label htmlFor="allergies" className="text-sm font-medium">
              Allergies (comma-separated)
            </Label>
            <Input
              id="allergies"
              placeholder="Penicillin, Shellfish..."
              value={formData.allergies}
              onChange={(e) => setFormData({ ...formData, allergies: e.target.value })}
              className="h-9"
            />
          </div>

          {/* Chronic Conditions */}
          <div className="space-y-2">
            <Label htmlFor="chronic_conditions" className="text-sm font-medium">
              Chronic Conditions (comma-separated)
            </Label>
            <Input
              id="chronic_conditions"
              placeholder="Hypertension, Diabetes..."
              value={formData.chronic_conditions}
              onChange={(e) =>
                setFormData({ ...formData, chronic_conditions: e.target.value })
              }
              className="h-9"
            />
          </div>

          <DialogFooter className="pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" variant="gradient" disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : editingMember ? "Update" : "Add"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddFamilyMemberModal;
