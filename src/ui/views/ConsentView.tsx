import { ShieldCheck, Cookie, Trash, Eye, GitBranch } from '@phosphor-icons/react';
import { Button } from '@/ui/components/ui/button';
import { Card, CardContent } from '@/ui/components/ui/card';
import { Separator } from '@/ui/components/ui/separator';
import { ScrollArea } from '@/ui/components/ui/scroll-area';

export function ConsentView({ onAccept }: { onAccept: () => void }) {
  return (
    <div className="flex flex-col h-full">
      <ScrollArea className="flex-1">
        <div className="flex flex-col gap-4 p-5">

          <div className="text-center">
            <img src="../assets/icons/icon-128.png" alt="ConsentTheater" className="w-16 h-16 mx-auto" />
            <h1 className="font-display text-lg font-bold mt-2">ConsentTheater</h1>
            <p className="text-xs text-muted-foreground mt-1">See which cookies and trackers a site uses</p>
          </div>

          <Separator />

          <div className="space-y-3">
            <h2 className="text-sm font-semibold">Before you start</h2>
            <p className="text-xs text-muted-foreground leading-relaxed">
              When you continue, Live opens and starts inspecting the selected tab. You don't need to click Test. Live reads data without clearing it.
            </p>
          </div>

          <Card>
            <CardContent className="p-3 space-y-3">
              <PermissionRow
                icon={<Eye size={16} />}
                title="Cookies and contacted hosts"
                description="Live requests cookies for the site and hosts it contacted, including login cookies. The browser may also return cookies for other subdomains. Live filters those out before showing results. Live drops the tab's host counts when you switch tabs or leave Live, unless a Test is running there."
              />
              <Separator />
              <PermissionRow
                icon={<Cookie size={16} />}
                title="Storage previews"
                description="Live reads each localStorage and sessionStorage key and its full value to measure its length. It keeps a preview of up to 500 UTF-16 code units until you switch tabs or leave Live. It does not read IndexedDB records."
              />
              <Separator />
              <PermissionRow
                icon={<Trash size={16} />}
                title="Test and Clear can sign you out"
                description="Both ask the browser to clear site data. Test also reloads the tab and checks banner text, cookie activity and network requests. Monitoring continues after the first snapshot, even with the sidebar closed. Close the tested tab to stop it."
              />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-3">
              <div className="flex items-start gap-2">
                <ShieldCheck size={16} className="text-link mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-semibold">Where the results go</p>
                  <p className="text-[11px] text-muted-foreground leading-relaxed mt-1">
                    The extension doesn't upload results. A Test can keep its raw network trace in browser session storage. Copy writes to your clipboard, PDF opens a report tab, and HAR downloads a file. Review exports before sharing.
                  </p>
                  <a href="https://consenttheater.org/extension/privacy/" target="_blank" rel="noopener" className="inline-block mt-1 text-[11px] text-link hover:underline">Read the extension privacy policy</a>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-3">
              <div className="flex items-start gap-2">
                <GitBranch size={16} className="text-link mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-semibold">Free and open source</p>
                  <p className="text-[11px] text-muted-foreground leading-relaxed mt-1">
                    The source code is public under the AGPL-3.0-or-later license.
                  </p>
                  <a
                    href="https://codeberg.org/ConsentTheater/extension"
                    target="_blank"
                    rel="noopener"
                    className="inline-block mt-1 text-[11px] text-link hover:underline"
                  >
                    View source on Codeberg →
                  </a>
                </div>
              </div>
            </CardContent>
          </Card>

          <p className="text-[10px] text-muted-foreground text-center leading-relaxed">
            Clicking "I understand, let's go" means you've read the above and you're okay with how ConsentTheater works.
          </p>

        </div>
      </ScrollArea>

      <div className="shrink-0 border-t bg-background p-3">
        <Button size="lg" onClick={onAccept} className="w-full text-sm">
          I understand, let's go
        </Button>
      </div>
    </div>
  );
}

function PermissionRow({ icon, title, description }: { icon: preact.ComponentChildren; title: string; description: string }) {
  return (
    <div className="flex items-start gap-2">
      <span className="text-muted-foreground mt-0.5 shrink-0">{icon}</span>
      <div>
        <p className="text-xs font-semibold">{title}</p>
        <p className="text-[11px] text-muted-foreground leading-relaxed">{description}</p>
      </div>
    </div>
  );
}
