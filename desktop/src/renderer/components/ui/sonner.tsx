import { Toaster as Sonner, type ToasterProps } from "sonner";
import {
  CircleCheckIcon,
  InfoIcon,
  TriangleAlertIcon,
  OctagonXIcon,
  LoaderCircleIcon,
} from "lucide-react";

// Avisos semánticos, centrados arriba; el tema llega desde ThemeProvider.
const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      className="toaster group"
      position="top-center"
      offset={64}
      richColors
      // Textos accesibles de sonner en español (los suyos vienen en inglés).
      containerAriaLabel="Notificaciones"
      icons={{
        success: <CircleCheckIcon className="size-4 text-create" />,
        info: <InfoIcon className="size-4 text-brand" />,
        warning: <TriangleAlertIcon className="size-4 text-amber-700 dark:text-amber-400" />,
        error: <OctagonXIcon className="size-4 text-destructive" />,
        loading: <LoaderCircleIcon className="ui-spinner size-4" />,
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
          "--success-bg": "color-mix(in oklch, var(--create) 8%, var(--popover))",
          "--success-border": "color-mix(in oklch, var(--create) 45%, var(--popover))",
          "--success-text": "var(--foreground)",
          "--error-bg": "color-mix(in oklch, var(--destructive) 8%, var(--popover))",
          "--error-border": "color-mix(in oklch, var(--destructive) 45%, var(--popover))",
          "--error-text": "var(--foreground)",
          "--warning-bg": "color-mix(in oklch, var(--chart-blocked) 8%, var(--popover))",
          "--warning-border": "color-mix(in oklch, var(--chart-blocked) 45%, var(--popover))",
          "--warning-text": "var(--foreground)",
          "--info-bg": "color-mix(in oklch, var(--brand) 8%, var(--popover))",
          "--info-border": "color-mix(in oklch, var(--brand) 45%, var(--popover))",
          "--info-text": "var(--foreground)",
        } as React.CSSProperties
      }
      toastOptions={{
        closeButtonAriaLabel: "Cerrar aviso",
        classNames: {
          toast: "cn-toast",
          title: "!text-[13px] !font-semibold",
          description: "!text-xs !leading-relaxed !text-inherit opacity-85",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
