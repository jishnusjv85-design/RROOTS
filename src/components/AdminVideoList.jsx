import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2, Pencil, Trash2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { deleteVideo, updateVideo } from "@/lib/server-fns";
import { CATEGORIES, LEVELS, formatDuration } from "@/lib/catalog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function AdminVideoList() {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editCategory, setEditCategory] = useState("Linux");
  const [editLevel, setEditLevel] = useState("Beginner");
  const [editError, setEditError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const { data: videos = [], isLoading } = useQuery({
    queryKey: ["admin-videos"],
    queryFn: async () => {
      const page = await base44.entities.Video.list({ sort: "-created_date", limit: 100 });
      return page?.items ?? [];
    },
  });

  const openEdit = (video) => {
    setEditing(video);
    setEditTitle(video.title || "");
    setEditDescription(video.description || "");
    setEditCategory(video.category || "Linux");
    setEditLevel(video.level || "Beginner");
    setEditError("");
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    setEditError("");
    if (editTitle.trim().length < 3) {
      setEditError("Give the session a title.");
      return;
    }
    setSaving(true);
    try {
      await updateVideo({
        data: {
          id: editing.id,
          title: editTitle.trim(),
          description: editDescription.trim(),
          category: editCategory,
          level: editLevel,
        },
      });
      toast.success("Session updated.");
      setEditing(null);
      await queryClient.invalidateQueries({ queryKey: ["admin-videos"] });
    } catch (err) {
      setEditError(err?.message || "Could not save changes.");
    } finally {
      setSaving(false);
    }
  };

  const removeVideo = async (video) => {
    setDeletingId(video.id);
    try {
      await deleteVideo({ data: { id: video.id } });
      toast.success("Session deleted.");
      await queryClient.invalidateQueries({ queryKey: ["admin-videos"] });
    } catch (err) {
      toast.error(err?.message || "Could not delete this session.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="rounded-lg border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <h2 className="font-heading text-base font-bold tracking-tight text-foreground">
          Published sessions
        </h2>
        <span className="font-mono text-xs text-muted-foreground">{videos.length} total</span>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        </div>
      ) : videos.length === 0 ? (
        <p className="px-5 py-12 text-center text-sm text-muted-foreground">
          Nothing published yet. Upload your first session on the left.
        </p>
      ) : (
        <ul className="divide-y divide-border">
          {videos.map((video) => (
            <li key={video.id} className="flex items-start justify-between gap-4 px-5 py-4">
              <div className="min-w-0">
                <p className="truncate font-heading text-sm font-semibold text-foreground">
                  {video.title}
                </p>
                <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                  {video.category} · {video.level} · {formatDuration(video.duration_seconds)} · ₹
                  {video.price ?? 20}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => openEdit(video)}
                  aria-label={`Edit ${video.title}`}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      disabled={deletingId === video.id}
                      aria-label={`Delete ${video.title}`}
                    >
                      {deletingId === video.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4 text-destructive" />
                      )}
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete this session?</AlertDialogTitle>
                      <AlertDialogDescription>
                        “{video.title}” will be removed from the catalog and its video file will no
                        longer be playable.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel className="font-mono text-xs">Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => removeVideo(video)}
                        className="bg-destructive font-mono text-xs text-destructive-foreground hover:bg-destructive/90"
                      >
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={!!editing} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-heading tracking-tight">Edit session</DialogTitle>
          </DialogHeader>
          <form onSubmit={saveEdit} className="space-y-4">
            <div>
              <Label htmlFor="edit-title" className="font-mono text-xs">
                Title
              </Label>
              <Input
                id="edit-title"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                maxLength={140}
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="edit-description" className="font-mono text-xs">
                Description
              </Label>
              <Textarea
                id="edit-description"
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                maxLength={1200}
                rows={3}
                className="mt-1.5"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="font-mono text-xs">Category</Label>
                <Select value={editCategory} onValueChange={setEditCategory}>
                  <SelectTrigger className="mt-1.5 font-mono text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c.name} value={c.name}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="font-mono text-xs">Level</Label>
                <Select value={editLevel} onValueChange={setEditLevel}>
                  <SelectTrigger className="mt-1.5 font-mono text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {LEVELS.map((l) => (
                      <SelectItem key={l} value={l}>
                        {l}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            {editError ? <p className="text-xs text-destructive">{editError}</p> : null}
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditing(null)}
                className="font-mono text-xs"
              >
                Cancel
              </Button>
              <Button type="submit" disabled={saving} className="font-mono text-xs font-semibold">
                {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Save changes
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}