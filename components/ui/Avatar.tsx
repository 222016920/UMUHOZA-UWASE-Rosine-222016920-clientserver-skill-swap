/* eslint-disable @next/next/no-img-element */
import type { PublicUser } from "@/types";
import { cn, initials } from "@/lib/utils";

const sizes = {
  xs: "size-6 text-[10px]",
  sm: "size-8 text-xs",
  md: "size-10 text-sm",
  lg: "size-14 text-lg",
  xl: "size-20 text-2xl",
};

export function Avatar({
  user,
  size = "md",
  className,
}: {
  user: Pick<PublicUser, "name" | "avatarColor" | "photo">;
  size?: keyof typeof sizes;
  className?: string;
}) {
  const classes = cn(
    "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-semibold text-white ring-2 ring-white",
    sizes[size],
    className,
  );
  if (user.photo) {
    return <img src={user.photo} alt={user.name} className={cn(classes, "object-cover")} />;
  }
  return (
    <span className={classes} style={{ backgroundColor: user.avatarColor }} aria-hidden>
      {initials(user.name)}
    </span>
  );
}
