import { useState } from "react";
import { Sparkles, Pencil, Check, X } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useStrategy } from "@/contexts/StrategyContext";

export function VisionHero() {
  const { data, updateVision } = useStrategy();
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(data.vision?.content || "");

  const handleSave = () => {
    if (editValue.trim()) {
      updateVision(editValue.trim());
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setEditValue(data.vision?.content || "");
    setIsEditing(false);
  };

  const handleEdit = () => {
    setEditValue(data.vision?.content || "");
    setIsEditing(true);
  };

  return (
    <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-primary via-primary/90 to-accent text-primary-foreground">
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGQ9Ik0zNiAxOGMtOS45NDEgMC0xOCA4LjA1OS0xOCAxOHM4LjA1OSAxOCAxOCAxOCAxOC04LjA1OSAxOC0xOC04LjA1OS0xOC0xOC0xOHoiIHN0cm9rZT0icmdiYSgyNTUsMjU1LDI1NSwwLjEpIiBzdHJva2Utd2lkdGg9IjIiLz48L2c+PC9zdmc+')] opacity-20" />
      <CardContent className="relative p-8 md:p-12">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/10 backdrop-blur-sm">
            <Sparkles className="h-6 w-6" />
          </div>
          <div className="flex-1 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium uppercase tracking-wider opacity-80">Our Vision</span>
              {!isEditing && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-primary-foreground/70 hover:text-primary-foreground hover:bg-white/10"
                  onClick={handleEdit}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
              )}
            </div>
            
            {isEditing ? (
              <div className="space-y-3">
                <Textarea
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  className="min-h-[100px] bg-white/10 border-white/20 text-primary-foreground placeholder:text-primary-foreground/50 text-lg"
                  placeholder="Enter your vision statement..."
                  maxLength={500}
                />
                <div className="flex items-center justify-between">
                  <span className="text-xs opacity-70">{editValue.length}/500 characters</span>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleCancel}
                      className="text-primary-foreground hover:bg-white/10"
                    >
                      <X className="h-4 w-4 mr-1" />
                      Cancel
                    </Button>
                    <Button
                      size="sm"
                      onClick={handleSave}
                      disabled={!editValue.trim()}
                      className="bg-white/20 hover:bg-white/30 text-primary-foreground"
                    >
                      <Check className="h-4 w-4 mr-1" />
                      Save
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              <h2 className="text-2xl md:text-3xl font-bold leading-relaxed">
                {data.vision?.content || "Define your vision to inspire your team."}
              </h2>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
