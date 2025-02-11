"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Edit2, Check, X, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface WorkspaceNameEditorProps {
  workspaceId: string;
  initialName: string;
  isAdmin: boolean;
  onUpdate?: (newName: string) => void;
}

export function WorkspaceNameEditor({
  workspaceId,
  initialName,
  isAdmin,
  onUpdate
}: WorkspaceNameEditorProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(initialName);
  const [isLoading, setIsLoading] = useState(false);

  // Update name when initialName changes
  useEffect(() => {
    setName(initialName);
  }, [initialName]);

  const handleSubmit = async () => {
    if (!name.trim() || name === initialName) {
      setIsEditing(false);
      setName(initialName);
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`/api/workspaces/${workspaceId}/update`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name: name.trim() }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success('Workspace name updated successfully');
        onUpdate?.(name);
      } else {
        throw new Error(data.error || 'Failed to update workspace name');
      }
    } catch (error: any) {
      console.error('Error updating workspace name:', error);
      toast.error(error.message || 'Failed to update workspace name');
      setName(initialName);
    } finally {
      setIsLoading(false);
      setIsEditing(false);
    }
  };

  if (!isAdmin) {
    return <span className="font-medium text-sm text-white">{initialName}</span>;
  }

  return (
    <div className="flex items-center gap-2 group relative bg-transparent rounded-md px-2 py-1 hover:bg-white/5 transition-colors">
      {isEditing ? (
        <>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="h-7 max-w-[200px] text-sm font-medium bg-white/10 border-purple-400/20 text-white placeholder:text-zinc-400"
            placeholder="Enter workspace name"
            autoFocus
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                handleSubmit();
              } else if (e.key === 'Escape') {
                setIsEditing(false);
                setName(initialName);
              }
            }}
          />
          <div className="flex items-center gap-1">
            <Button
              size="sm"
              variant="ghost"
              onClick={handleSubmit}
              disabled={isLoading}
              className="h-7 w-7 p-0 hover:bg-white/10"
              title="Save changes"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin text-zinc-400" />
              ) : (
                <Check className="h-4 w-4 text-emerald-400" />
              )}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setIsEditing(false);
                setName(initialName);
              }}
              disabled={isLoading}
              className="h-7 w-7 p-0 hover:bg-white/10"
              title="Cancel"
            >
              <X className="h-4 w-4 text-red-400" />
            </Button>
          </div>
        </>
      ) : (
        <>
          <span className="font-medium text-sm text-white cursor-pointer" onClick={() => setIsEditing(true)}>
            {name}
          </span>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setIsEditing(true)}
            className="h-7 px-2 text-xs opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white/10 flex items-center gap-1.5"
            title="Edit workspace name"
          >
            <Edit2 className="h-3.5 w-3.5 text-zinc-400" />
            <span className="text-zinc-400">Edit</span>
          </Button>
        </>
      )}
    </div>
  );
} 