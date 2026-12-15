import "@/ui/index.css";

type Props = {
  lang: string;
  children: React.ReactNode;
};

function Document({ lang, children }: Props) {
  return (
    <html lang={lang}>
      <body>{children}</body>
    </html>
  );
}

export { Document };
