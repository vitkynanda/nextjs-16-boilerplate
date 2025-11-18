import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function randomId() {
  // Generate a random string and ensure it's sufficiently unique by using Date.now()
  return `tl-${Math.random().toString(36).substr(2, 9)}-${Date.now()
    .toString(36)
    .substr(-4)}`;
}
