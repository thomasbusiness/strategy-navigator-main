import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { focusAreaSchema, FocusAreaFormData } from "@/lib/schemas";
import { useStrategy } from "@/contexts/StrategyContext";
import { FocusArea } from "@/types/strategy";

interface FocusAreaModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  focusArea?: FocusArea | null;
}

const colorOptions = [
  { value: "hsl(221, 83%, 53%)", label: "Blue" },
  { value: "hsl(142, 71%, 45%)", label: "Green" },
  { value: "hsl(262, 83%, 58%)", label: "Purple" },
  { value: "hsl(25, 95%, 53%)", label: "Orange" },
  { value: "hsl(0, 84%, 60%)", label: "Red" },
  { value: "hsl(199, 89%, 48%)", label: "Cyan" },
  { value: "hsl(339, 82%, 51%)", label: "Pink" },
  { value: "hsl(38, 92%, 50%)", label: "Amber" },
];

export function FocusAreaModal({ open, onOpenChange, focusArea }: FocusAreaModalProps) {
  const { addFocusArea, updateFocusArea } = useStrategy();
  const isEditing = !!focusArea;

  const form = useForm<FocusAreaFormData>({
    resolver: zodResolver(focusAreaSchema),
    defaultValues: focusArea ? {
      name: focusArea.name,
      description: focusArea.description,
      colorCode: focusArea.colorCode,
    } : {
      name: "",
      description: "",
      colorCode: colorOptions[0].value,
    },
  });

  const onSubmit = (formData: FocusAreaFormData) => {
    if (isEditing && focusArea) {
      updateFocusArea(focusArea.id, formData);
    } else {
      addFocusArea(formData as Omit<FocusArea, 'id'>);
    }
    onOpenChange(false);
    form.reset();
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      form.reset();
    }
    onOpenChange(newOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[450px]">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Focus Area" : "Create Focus Area"}</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Happy Customers" {...field} maxLength={50} />
                  </FormControl>
                  <FormMessage />
                  <p className="text-xs text-muted-foreground">
                    Tip: Start with an adjective (e.g., "Strong Financial Control", "Growing Business")
                  </p>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Brief description of this focus area..." 
                      {...field} 
                      maxLength={150}
                      className="resize-none"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="colorCode"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Color</FormLabel>
                  <FormControl>
                    <div className="flex flex-wrap gap-2">
                      {colorOptions.map((color) => (
                        <button
                          key={color.value}
                          type="button"
                          onClick={() => field.onChange(color.value)}
                          className={`w-8 h-8 rounded-full transition-all ${
                            field.value === color.value 
                              ? "ring-2 ring-offset-2 ring-primary scale-110" 
                              : "hover:scale-105"
                          }`}
                          style={{ backgroundColor: color.value }}
                          title={color.label}
                        />
                      ))}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit">{isEditing ? "Save Changes" : "Create Focus Area"}</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
