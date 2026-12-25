import { clsx, type ClassValue } from "clsx";
import { format, isValid, parseISO } from "date-fns";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Shows "--" when there is no date, as format throws an error on invalid dates
export function formatTime(isoTimestamp?: string | null, formatStr?: string) {
  const date = parseISO(isoTimestamp || "");
  if (!isValid(date)) return "--";
  return format(date, formatStr || "MMM dd, hh:mm a");
}

export function getInitial(name?: string | null) {
  return name?.trim().charAt(0).toUpperCase() || "--";
}

export function capitalize(str: string) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function formatParams(params: { [key: string]: string }) {
  const formattedParams: { [key: string]: string } = {};
  Object.keys(params).forEach((key) => {
    formattedParams[toCamelCase(key)] = params[key] ?? "";
  });
  return formattedParams;
}

export function toCamelCase(str: string) {
  return str
    .split(" ")
    .map((word, index) =>
      index === 0
        ? word.toLowerCase()
        : word.charAt(0).toUpperCase() + word.slice(1)
    )
    .join("");
}

export const calculateAge = (dobString?: string) => {
  if (!dobString) return "--";

  const dob = new Date(dobString);
  const today = new Date();

  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  const dayDiff = today.getDate() - dob.getDate();

  if (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)) {
    age--;
  }

  return age;
};

export const containerVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.3,
      staggerChildren: 0.1,
    },
  },
};

export const dynamicContainerVariants = (index: number) => ({
  hidden: { opacity: 0, y: -20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring",
      stiffness: 100,
      damping: 12,
      delay: index * 0.1,
    },
  },
});
