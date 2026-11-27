import Link from "next/link";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ExternalLink, BookOpen, FileText, Download, ChevronRight, StickyNote } from "lucide-react";

interface StudyMaterialCardProps {
  title: string;
  type: "video" | "pdf" | "note";
  url: string;
  contentId: string;
  basePath: string; // e.g., /course/sem/sub
  isLast?: boolean;
}

export function StudyMaterialCard({ title, type, url, contentId, basePath, isLast }: StudyMaterialCardProps) {
  const getDownloadUrl = (viewUrl: string) => {
    if (viewUrl.includes('drive.google.com')) {
      const match = viewUrl.match(/\/d\/(.+?)\//) || viewUrl.match(/id=(.+?)(&|$)/);
      if (match && match[1]) {
        return `https://drive.google.com/uc?export=download&id=${match[1]}`;
      }
    }
    return viewUrl;
  };

  return (
    <div className={cn(
      "flex items-center justify-between p-4.5 transition-all duration-200 hover:bg-primary/5 group",
      !isLast && "border-b border-[#e2eae6]"
    )}>
      <div className="flex items-center gap-4 min-w-0">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white transition-colors shrink-0">
          {type === 'note' ? <StickyNote className="h-5 w-5" /> : <FileText className="h-5 w-5" />}
        </div>
        <div className="min-w-0">
          <h3 className="font-bold text-[#1c2421] group-hover:text-primary transition-colors truncate pr-4">{title}</h3>
          <p className="text-[11px] text-[#687771] mt-0.5 uppercase tracking-wider font-bold">
            {type === 'note' ? 'Study Note' : 'PDF Document'}
          </p>
        </div>
      </div>
      
      <div className="flex items-center gap-2 shrink-0">
         <Button
           variant="ghost"
           size="icon"
           asChild
           title={type === 'note' ? 'Download Note' : 'Download PDF'}
           className="h-9 w-9 text-[#687771]/60 hover:text-primary hover:bg-primary/10 rounded-xl"
         >
            <a
              href={getDownloadUrl(url)}
              download
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Download ${title}`}
            >
              <Download className="h-4.5 w-4.5" />
            </a>
         </Button>
         
         {basePath && contentId ? (
           <Link 
             href={`${basePath}/read/${contentId}`}
             aria-label={`Read ${title} online`}
             className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary/10 text-primary hover:bg-primary hover:text-white transition-all text-xs font-bold ml-2 border border-primary/10"
           >
             <BookOpen className="h-3.5 w-3.5" />
             <span className="hidden sm:inline">Read Online</span>
             <ChevronRight className="h-3.5 w-3.5" />
           </Link>
         ) : (
           <a 
             href={url}
             target="_blank"
             rel="noopener noreferrer"
             aria-label={`Read ${title} online`}
             className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary/10 text-primary hover:bg-primary hover:text-white transition-all text-xs font-bold ml-2 border border-primary/10"
           >
             <BookOpen className="h-3.5 w-3.5" />
             <span className="hidden sm:inline">Read Online</span>
             <ChevronRight className="h-3.5 w-3.5" />
           </a>
         )}
      </div>
    </div>
  );
}
