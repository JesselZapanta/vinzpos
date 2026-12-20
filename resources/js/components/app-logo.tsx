export default function AppLogo() {
    return (
        <>
            <span className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-black/10 bg-white p-2 shadow-sm group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:rounded-lg group-data-[collapsible=icon]:p-1 md:size-20 dark:border-white/10">
                <img
                    src="/images/vinz-itech-logo-128.webp"
                    alt=""
                    width="128"
                    height="128"
                    decoding="async"
                    className="h-full w-full object-contain"
                />
            </span>
            <span className="grid text-center group-data-[collapsible=icon]:hidden">
                <span className="truncate text-base leading-tight font-semibold">
                    Vinz-ITech
                </span>
                <span className="mt-0.5 truncate text-[10px] font-medium tracking-[0.16em] text-slate-600 uppercase dark:text-slate-400">
                    POS &amp; Inventory
                </span>
            </span>
        </>
    );
}
