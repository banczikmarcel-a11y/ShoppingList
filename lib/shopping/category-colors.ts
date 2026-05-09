export function getCategoryColorClasses(colorToken?: string | null) {
  switch (colorToken) {
    case "emerald":
      return "border-emerald-200 bg-emerald-100 text-emerald-900";
    case "sky":
      return "border-sky-200 bg-sky-100 text-sky-900";
    case "amber":
      return "border-amber-200 bg-amber-100 text-amber-900";
    case "rose":
      return "border-rose-200 bg-rose-100 text-rose-900";
    case "violet":
      return "border-violet-200 bg-violet-100 text-violet-900";
    default:
      return "border-stone-200 bg-stone-100 text-stone-900";
  }
}
