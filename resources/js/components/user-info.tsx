import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useInitials } from '@/hooks/use-initials';
import type { User } from '@/types';

export function UserInfo({
    user,
    showEmail = false,
    showRole = false,
}: {
    user: User;
    showEmail?: boolean;
    showRole?: boolean;
}) {
    const getInitials = useInitials();

    return (
        <>
            <Avatar className="h-8 w-8 overflow-hidden rounded-full">
                <AvatarImage
                    src={user.avatar}
                    alt={`${user.first_name} ${user.last_name}`}
                />
                <AvatarFallback className="rounded-lg bg-[#FFD400] text-[#0B1220]">
                    {getInitials(user.first_name, user.last_name)}
                </AvatarFallback>
            </Avatar>
            <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                <span className="truncate font-medium">
                    {user.first_name} {user.last_name}
                </span>
                {showRole ? (
                    <span className="truncate text-[11px] text-muted-foreground">
                        {user.role?.name ?? 'Staff'}
                    </span>
                ) : showEmail ? (
                    <span className="truncate text-xs text-muted-foreground">
                        {user.email}
                    </span>
                ) : null}
            </div>
        </>
    );
}
