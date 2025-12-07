"use client";

import { SidebarTrigger } from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "../ui/button";
import { useIsMobile } from "@/hooks/use-mobile";
import { Menu, LogOut, User as UserIcon } from "lucide-react";
import { getImage } from "@/lib/placeholder-images";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from '@/lib/utils';
import type { User } from '@supabase/supabase-js';
import { useMounted } from "@/hooks/use-mounted";


export function Header({ user }: { user: User | null }) {
  const isMobile = useIsMobile();
  const supabase = createSupabaseBrowserClient();
  const router = useRouter();
  const userAvatar = getImage("user-avatar");
  const isMounted = useMounted();

  const onLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
    // We don't need to call router.refresh() here as the middleware will handle redirection.
  }

  const userAvatarFallback = user?.email?.charAt(0).toUpperCase() || <UserIcon className="h-4 w-4" />;

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-sm sm:px-6">
      <SidebarTrigger asChild className="md:hidden">
        <Button variant="ghost" size="icon">
          <Menu className="size-5" />
          <span className="sr-only">Toggle Sidebar</span>
        </Button>
      </SidebarTrigger>
      <div className="flex-1" />
      {isMounted ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Avatar className="cursor-pointer">
              {userAvatar && <AvatarImage src={userAvatar.imageUrl} alt={userAvatar.description} data-ai-hint={userAvatar.imageHint} />}
              <AvatarFallback>{userAvatarFallback}</AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>{user?.email || 'My Account'}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Settings</DropdownMenuItem>
            <DropdownMenuItem>Support</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={onLogout} className="text-destructive">
              <LogOut className="mr-2 h-4 w-4" />
              <span>Logout</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
         <Avatar>
            <AvatarFallback>{userAvatarFallback}</AvatarFallback>
         </Avatar>
      )}
    </header>
  );
}
