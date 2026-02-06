import { useState } from "react";
import { Lightbulb, Shield, Users, Star, Heart, Zap, Globe, Leaf, Pencil, Check, X, Plus, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useStrategy } from "@/contexts/StrategyContext";
import { Value } from "@/types/strategy";

const iconOptions = [
  { value: "Lightbulb", label: "Lightbulb", Icon: Lightbulb },
  { value: "Shield", label: "Shield", Icon: Shield },
  { value: "Users", label: "Users", Icon: Users },
  { value: "Star", label: "Star", Icon: Star },
  { value: "Heart", label: "Heart", Icon: Heart },
  { value: "Zap", label: "Zap", Icon: Zap },
  { value: "Globe", label: "Globe", Icon: Globe },
  { value: "Leaf", label: "Leaf", Icon: Leaf },
];

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Lightbulb,
  Shield,
  Users,
  Star,
  Heart,
  Zap,
  Globe,
  Leaf,
};

interface ValueFormData {
  title: string;
  description: string;
  icon: string;
}

export function ValuesGrid() {
  const { data, addValue, updateValue, deleteValue } = useStrategy();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<ValueFormData>({ title: "", description: "", icon: "Star" });
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newValueForm, setNewValueForm] = useState<ValueFormData>({ title: "", description: "", icon: "Star" });

  const handleEdit = (value: Value) => {
    setEditingId(value.id);
    setEditForm({ title: value.title, description: value.description, icon: value.icon });
  };

  const handleSaveEdit = (id: string) => {
    if (editForm.title.trim() && editForm.description.trim()) {
      updateValue(id, {
        title: editForm.title.trim(),
        description: editForm.description.trim(),
        icon: editForm.icon,
      });
      setEditingId(null);
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditForm({ title: "", description: "", icon: "Star" });
  };

  const handleAddValue = () => {
    if (newValueForm.title.trim() && newValueForm.description.trim()) {
      addValue({
        title: newValueForm.title.trim(),
        description: newValueForm.description.trim(),
        icon: newValueForm.icon,
      });
      setNewValueForm({ title: "", description: "", icon: "Star" });
      setIsAddDialogOpen(false);
    }
  };

  const colors = [
    "bg-primary/10 text-primary",
    "bg-accent/10 text-accent",
    "bg-[hsl(var(--success))]/10 text-[hsl(var(--success))]",
    "bg-[hsl(var(--warning))]/10 text-[hsl(var(--warning))]",
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold">Our Values</h3>
        <Button onClick={() => setIsAddDialogOpen(true)} variant="outline" size="sm" className="gap-2">
          <Plus className="h-4 w-4" />
          Add Value
        </Button>
      </div>
      
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {data.values.map((value, index) => {
          const IconComponent = iconMap[value.icon] || Star;
          const colorClass = colors[index % colors.length];
          const isEditing = editingId === value.id;

          return (
            <Card key={value.id} className="group transition-all hover:shadow-md relative">
              {isEditing ? (
                <>
                  <CardHeader className="pb-2">
                    <div className="space-y-3">
                      <Select
                        value={editForm.icon}
                        onValueChange={(val) => setEditForm(prev => ({ ...prev, icon: val }))}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue>
                            {iconOptions.find(opt => opt.value === editForm.icon) && (
                              <div className="flex items-center gap-2">
                                {(() => {
                                  const IconComp = iconMap[editForm.icon];
                                  return IconComp ? <IconComp className="h-4 w-4" /> : null;
                                })()}
                                <span>{editForm.icon}</span>
                              </div>
                            )}
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          {iconOptions.map(({ value: iconValue, label, Icon }) => (
                            <SelectItem key={iconValue} value={iconValue}>
                              <div className="flex items-center gap-2">
                                <Icon className="h-4 w-4" />
                                <span>{label}</span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Input
                        value={editForm.title}
                        onChange={(e) => setEditForm(prev => ({ ...prev, title: e.target.value }))}
                        placeholder="Value title"
                        maxLength={50}
                      />
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Textarea
                      value={editForm.description}
                      onChange={(e) => setEditForm(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="Value description"
                      className="min-h-[60px] resize-none"
                      maxLength={150}
                    />
                    <div className="flex gap-2">
                      <Button size="sm" variant="ghost" onClick={handleCancelEdit} className="flex-1">
                        <X className="h-4 w-4 mr-1" />
                        Cancel
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handleSaveEdit(value.id)}
                        className="flex-1"
                        disabled={!editForm.title.trim() || !editForm.description.trim()}
                      >
                        <Check className="h-4 w-4 mr-1" />
                        Save
                      </Button>
                    </div>
                  </CardContent>
                </>
              ) : (
                <>
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-lg ${colorClass}`}>
                        <IconComponent className="h-5 w-5" />
                      </div>
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleEdit(value)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete Value</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to delete "{value.title}"? This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => deleteValue(value.id)}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                    <CardTitle className="text-lg">{value.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">{value.description}</p>
                  </CardContent>
                </>
              )}
            </Card>
          );
        })}
      </div>

      {/* Add Value Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Add New Value</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Icon</label>
              <Select
                value={newValueForm.icon}
                onValueChange={(val) => setNewValueForm(prev => ({ ...prev, icon: val }))}
              >
                <SelectTrigger>
                  <SelectValue>
                    <div className="flex items-center gap-2">
                      {(() => {
                        const IconComp = iconMap[newValueForm.icon];
                        return IconComp ? <IconComp className="h-4 w-4" /> : null;
                      })()}
                      <span>{newValueForm.icon}</span>
                    </div>
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {iconOptions.map(({ value: iconValue, label, Icon }) => (
                    <SelectItem key={iconValue} value={iconValue}>
                      <div className="flex items-center gap-2">
                        <Icon className="h-4 w-4" />
                        <span>{label}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Title</label>
              <Input
                value={newValueForm.title}
                onChange={(e) => setNewValueForm(prev => ({ ...prev, title: e.target.value }))}
                placeholder="e.g., Innovation"
                maxLength={50}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Description</label>
              <Textarea
                value={newValueForm.description}
                onChange={(e) => setNewValueForm(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Describe this value..."
                className="min-h-[80px]"
                maxLength={150}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleAddValue}
              disabled={!newValueForm.title.trim() || !newValueForm.description.trim()}
            >
              Add Value
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
