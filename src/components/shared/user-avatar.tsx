import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { initials } from "@/lib/utils/initials";

// Dekoratif: nama selalu tertulis di sebelahnya.
export function UserAvatar({ name, avatarUrl }: { name: string; avatarUrl: string | null }) {
  return (
    <Avatar aria-hidden>
      {avatarUrl ? <AvatarImage src={avatarUrl} alt="" referrerPolicy="no-referrer" /> : null}
      <AvatarFallback className="bg-accent text-xs font-semibold text-accent-foreground">
        {initials(name)}
      </AvatarFallback>
    </Avatar>
  );
}
