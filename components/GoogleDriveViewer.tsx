import { Button } from "@/components/ui/button";
import { ExternalLink } from "lucide-react";

interface GoogleDriveViewerProps {
  url: string;
  type: "video" | "pdf" | "note";
  title: string;
}

export function GoogleDriveViewer({ url, type, title }: GoogleDriveViewerProps) {
  const getEmbedUrl = (url: string) => {
    try {
      // 1. YouTube Strings
      const youtubeRegex = /^(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|\S*?[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
      const youtubeMatch = url.match(youtubeRegex);

      if (youtubeMatch && youtubeMatch[1]) {
          return `https://www.youtube.com/embed/${youtubeMatch[1]}`;
      }

       // 2. Google Drive Strings
       // Pattern 1: https://drive.google.com/file/d/VIDEO_ID/view?usp=sharing
       // Pattern 2: https://drive.google.com/open?id=VIDEO_ID
       let id = "";
       const parts = url.split("/");
       const dIndex = parts.indexOf("d");
       
       if (dIndex !== -1 && parts[dIndex + 1]) {
           id = parts[dIndex + 1];
       } else {
           const urlObj = new URL(url);
           id = urlObj.searchParams.get("id") || "";
       }

       if (id) {
         return `https://drive.google.com/file/d/${id}/preview`;
       }

       return url; // Fallback
    } catch {
        return url;
    }
  };

  const embedUrl = getEmbedUrl(url);
  const isDrive = url.includes("drive.google.com");

  return (
    <div className="space-y-4">
      <div
        className={
          type === "video"
            ? "aspect-video w-full bg-white rounded-2xl overflow-hidden border border-[#e2eae6] relative shadow-sm shadow-primary/5"
            : "w-full h-[calc(100vh-11rem)] min-h-[600px] bg-white rounded-2xl overflow-hidden border border-[#e2eae6] relative shadow-sm shadow-primary/5"
        }
      >
        <iframe
          src={embedUrl}
          className="w-full h-full absolute top-0 left-0 border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
          title={title}
        ></iframe>
      </div>
      <div className="flex items-center justify-between gap-4">
         <h3 className="font-semibold text-[#1c2421] truncate pr-4">{title}</h3>
         <div className="flex gap-2 shrink-0">
            <Button variant="outline" size="sm" asChild>
                <a href={url} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="mr-2 h-4 w-4" />{" "}
                    {isDrive ? "Open in Drive" : type === "video" ? "Open Video" : "Open PDF"}
                </a>
            </Button>
         </div>
      </div>
    </div>
  );
}
