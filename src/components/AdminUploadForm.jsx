import { useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2, Upload } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { createVideo } from "@/lib/server-fns";
import { CATEGORIES, LEVELS, MAX_DURATION_SECONDS, formatDuration } from "@/lib/catalog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

function readVideoDuration(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const el = document.createElement("video");
    el.preload = "metadata";
    el.onloadedmetadata = () => {
      URL.revokeObjectURL(url);
      resolve(el.duration);
    };
    el.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not read this video file."));
    };
    el.src = url;
  });
}

export default function AdminUploadForm() {
  const queryClient = useQueryClient();
  const videoInputRef = useRef(null);
  const thumbInputRef = useRef(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Linux");
  const [level, setLevel] = useState("Beginner");
  const [commands, setCommands] = useState("");
  const [videoFile, setVideoFile] = useState(null);
  const [duration, setDuration] = useState(null);
  const [thumbFile, setThumbFile] = useState(null);
  const [fileError, setFileError] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");

  const onVideoChange = async (e) => {
    const file = e.target.files?.[0] || null;
    setFileError("");
    setVideoFile(null);
    setDuration(null);
    if (!file) return;
    if (!file.type.startsWith("video/")) {
      setFileError("Choose a video file (MP4, WebM or MOV).");
      e.target.value = "";
      return;
    }
    try {
      const seconds = await readVideoDuration(file);
      if (!Number.isFinite(seconds) || seconds <= 0) {
        setFileError("Could not read this video's length.");
        e.target.value = "";
        return;
      }
      if (seconds > MAX_DURATION_SECONDS) {
        setFileError(
          `This video is ${formatDuration(seconds)} long — the limit is 15:00 per video.`
        );
        e.target.value = "";
        return;
      }
      setVideoFile(file);
      setDuration(seconds);
    } catch (err) {
      setFileError(err.message || "Could not read this video file.");
      e.target.value = "";
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (title.trim().length < 3) {
      setError("Give the session a title.");
      return;
    }
    if (!videoFile || !duration) {
      setError("Add a video file — 15 minutes maximum.");
      return;
    }
    setBusy(true);
    try {
      setStatus("Uploading video…");
      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file: videoFile });

      let thumbnail_url = "";
      if (thumbFile) {
        setStatus("Uploading thumbnail…");
        const uploaded = await base44.integrations.Core.UploadPublicFile({ file: thumbFile });
        thumbnail_url = uploaded?.file_url || "";
      }

      setStatus("Saving session…");
      await createVideo({
        data: {
          title: title.trim(),
          description: description.trim(),
          category,
          level,
          duration_seconds: Math.round(duration),
          thumbnail_url,
          commands: commands.trim(),
          file_uri,
          file_name: videoFile.name,
        },
      });

      toast.success("Session published.");
      setTitle("");
      setDescription("");
      setCommands("");
      setVideoFile(null);
      setDuration(null);
      setThumbFile(null);
      if (videoInputRef.current) videoInputRef.current.value = "";
      if (thumbInputRef.current) thumbInputRef.current.value = "";
      await queryClient.invalidateQueries({ queryKey: ["admin-videos"] });
    } catch (err) {
      setError(err?.message || "Upload failed. Please try again.");
    } finally {
      setBusy(false);
      setStatus("");
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-5 rounded-lg border border-border bg-card p-5 sm:p-6">
      <div>
        <Label htmlFor="video-title" className="font-mono text-xs">
          Title
        </Label>
        <Input
          id="video-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Linux File Permissions Without the Guesswork"
          maxLength={140}
          className="mt-1.5"
        />
      </div>

      <div>
        <Label htmlFor="video-description" className="font-mono text-xs">
          Description
        </Label>
        <Textarea
          id="video-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="What will the learner be able to do after this session?"
          maxLength={1200}
          rows={3}
          className="mt-1.5"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label className="font-mono text-xs">Category</Label>
          <Select value={category} onValueChange={setCategory}>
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
          <Select value={level} onValueChange={setLevel}>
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

      <div>
        <Label htmlFor="video-file" className="font-mono text-xs">
          Video file (max 15:00)
        </Label>
        <Input
          id="video-file"
          ref={videoInputRef}
          type="file"
          accept="video/*"
          onChange={onVideoChange}
          disabled={busy}
          className="mt-1.5 cursor-pointer font-mono text-xs file:mr-3 file:rounded file:border-0 file:bg-foreground file:px-3 file:py-1 file:font-mono file:text-xs file:text-background"
        />
        {duration ? (
          <p className="mt-1.5 font-mono text-[11px] text-emerald-600">
            {formatDuration(duration)} · ready to upload
          </p>
        ) : null}
        {fileError ? <p className="mt-1.5 text-xs text-destructive">{fileError}</p> : null}
      </div>

      <div>
        <Label htmlFor="thumb-file" className="font-mono text-xs">
          Thumbnail (optional)
        </Label>
        <Input
          id="thumb-file"
          ref={thumbInputRef}
          type="file"
          accept="image/*"
          onChange={(e) => setThumbFile(e.target.files?.[0] || null)}
          disabled={busy}
          className="mt-1.5 cursor-pointer font-mono text-xs file:mr-3 file:rounded file:border-0 file:bg-foreground file:px-3 file:py-1 file:font-mono file:text-xs file:text-background"
        />
        <p className="mt-1.5 text-[11px] text-muted-foreground">
          Without one, the session uses its category artwork.
        </p>
      </div>

      <div>
        <Label htmlFor="video-commands" className="font-mono text-xs">
          Commands shown (optional)
        </Label>
        <Textarea
          id="video-commands"
          value={commands}
          onChange={(e) => setCommands(e.target.value)}
          placeholder={"chmod 640 deploy.sh\nchown www-data:www-data deploy.sh"}
          rows={3}
          className="mt-1.5 font-mono text-xs"
        />
        <p className="mt-1.5 text-[11px] text-muted-foreground">
          Shown under the player after purchase, with a copy button.
        </p>
      </div>

      {error ? (
        <p className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive">
          {error}
        </p>
      ) : null}

      <Button type="submit" disabled={busy} className="w-full font-mono text-sm font-semibold">
        {busy ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            {status || "Working…"}
          </>
        ) : (
          <>
            <Upload className="mr-2 h-4 w-4" />
            Publish session
          </>
        )}
      </Button>
      <p className="text-center font-mono text-[11px] text-muted-foreground">
        Video files are stored privately — only paying learners get a temporary playback link.
      </p>
    </form>
  );
}