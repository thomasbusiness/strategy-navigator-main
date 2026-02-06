import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Settings, Check, X } from "lucide-react";
import { getCopilotConfig, saveCopilotConfig, clearCopilotConfig, isCopilotConfigured } from "@/lib/copilot";
import { useToast } from "@/hooks/use-toast";

export function CopilotSettings() {
  const [apiKey, setApiKey] = useState("");
  const [endpoint, setEndpoint] = useState("");
  const [isConfigured, setIsConfigured] = useState(false);
  
  const { toast } = useToast();

  useEffect(() => {
    const config = getCopilotConfig();
    if (config) {
      setApiKey(config.apiKey);
      setEndpoint(config.endpoint);
      setIsConfigured(true);
    }
  }, []);

  const handleSave = () => {
    if (!apiKey.trim() || !endpoint.trim()) {
      toast({
        title: "Missing fields",
        description: "Please provide both API key and endpoint URL.",
        variant: "destructive",
      });
      return;
    }

    saveCopilotConfig({ apiKey: apiKey.trim(), endpoint: endpoint.trim() });
    setIsConfigured(true);
    toast({
      title: "Configuration saved",
      description: "Microsoft Copilot is now configured.",
    });
  };

  const handleClear = () => {
    clearCopilotConfig();
    setApiKey("");
    setEndpoint("");
    setIsConfigured(false);
    toast({
      title: "Configuration cleared",
      description: "Microsoft Copilot configuration has been removed.",
    });
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            <CardTitle className="text-lg">Microsoft Copilot Configuration</CardTitle>
          </div>
          <Badge variant={isConfigured ? "default" : "secondary"}>
            {isConfigured ? (
              <><Check className="h-3 w-3 mr-1" /> Connected</>
            ) : (
              <><X className="h-3 w-3 mr-1" /> Not configured</>
            )}
          </Badge>
        </div>
        <CardDescription>
          Configure your Azure OpenAI / Microsoft Copilot API credentials to enable AI-powered strategy insights.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="endpoint">API Endpoint URL</Label>
          <Input
            id="endpoint"
            type="url"
            placeholder="https://your-resource.openai.azure.com/openai/deployments/your-deployment/chat/completions?api-version=2024-02-01"
            value={endpoint}
            onChange={(e) => setEndpoint(e.target.value)}
          />
          <p className="text-xs text-muted-foreground">
            Your Azure OpenAI endpoint with deployment name and API version
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="apiKey">API Key</Label>
          <Input
            id="apiKey"
            type="password"
            placeholder="Enter your API key"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
          />
          <p className="text-xs text-muted-foreground">
            Your Azure OpenAI API key (stored locally in your browser)
          </p>
        </div>

        <div className="flex gap-2 pt-2">
          <Button onClick={handleSave} className="flex-1">
            Save Configuration
          </Button>
          {isConfigured && (
            <Button onClick={handleClear} variant="outline">
              Clear
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
