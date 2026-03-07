import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Bell, LogOut } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAppData } from "../hooks/useAppData";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { RatingBadge } from "./RatingBadge";

export function Header() {
  const { identity, clear } = useInternetIdentity();
  const { getUserRole, getEditor, getClient, getNotificationsForEditor } =
    useAppData();
  const navigate = useNavigate();

  const principalId = identity?.getPrincipal().toString();
  const role = principalId ? getUserRole(principalId) : "none";

  const editor =
    role === "editor" && principalId ? getEditor(principalId) : undefined;
  const client =
    role === "client" && principalId ? getClient(principalId) : undefined;

  const notifications =
    editor && principalId ? getNotificationsForEditor(principalId) : [];
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleLogout = () => {
    clear();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-sm">
      <div className="container mx-auto flex h-14 items-center justify-between px-4">
        {/* Logo */}
        <Link
          to="/"
          className="flex items-center gap-2 group"
          data-ocid="nav.link"
        >
          <div className="border-trace h-9 w-9 flex items-center justify-center shrink-0">
            <img
              src="/assets/generated/ew-logo-transparent.dim_64x64.png"
              alt="EW Logo"
              className="h-7 w-7 object-contain"
            />
          </div>
          <span className="font-display text-lg font-black tracking-tight text-foreground">
            EDIT<span className="text-primary">WARS</span>
          </span>
        </Link>

        {/* Nav actions */}
        <div className="flex items-center gap-3">
          {identity ? (
            <>
              {/* User role display */}
              {(editor || client) && (
                <div className="hidden sm:flex items-center gap-2 text-sm text-muted-foreground">
                  {editor && <RatingBadge rating={editor.rating} size="sm" />}
                  <span className="font-medium text-foreground">
                    {editor?.name ?? client?.name}
                  </span>
                  <span className="text-xs px-1.5 py-0.5 rounded-sm border border-border text-muted-foreground uppercase tracking-wider">
                    {role}
                  </span>
                </div>
              )}

              {/* Notification bell (editors only) */}
              {editor && (
                <Link
                  to="/dashboard/editor"
                  className="relative"
                  data-ocid="nav.link"
                >
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 relative"
                    data-ocid="notifications.button"
                  >
                    <Bell className="h-4 w-4" />
                    {unreadCount > 0 && (
                      <Badge
                        className="absolute -top-1 -right-1 h-4 w-4 min-w-0 p-0 flex items-center justify-center text-[9px] bg-primary text-primary-foreground border-0 rounded-full"
                        data-ocid="notifications.toast"
                      >
                        {unreadCount > 9 ? "9+" : unreadCount}
                      </Badge>
                    )}
                  </Button>
                </Link>
              )}

              {/* Dashboard link */}
              {role !== "none" && (
                <Link
                  to={
                    role === "editor"
                      ? "/dashboard/editor"
                      : "/dashboard/client"
                  }
                  data-ocid="nav.link"
                >
                  <Button
                    variant="ghost"
                    size="sm"
                    className="hidden sm:flex text-xs"
                  >
                    Dashboard
                  </Button>
                </Link>
              )}

              {/* Logout */}
              <Button
                variant="ghost"
                size="icon"
                onClick={handleLogout}
                className="h-8 w-8 text-muted-foreground hover:text-destructive"
                data-ocid="nav.button"
                title="Logout"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </>
          ) : (
            <Link to="/" data-ocid="nav.link">
              <Button
                size="sm"
                variant="outline"
                className="text-xs border-primary/30 text-primary hover:bg-primary hover:text-primary-foreground"
              >
                Login
              </Button>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
