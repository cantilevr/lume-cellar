type Props = {
  title: string;
  text: string;
};

function TextSection({ title, text }: Props) {
  return (
    <section className="flex flex-col gap-1">
      <h2 className="text-sm font-medium">{title}</h2>
      <p className="text-sm leading-relaxed whitespace-pre-line">{text}</p>
    </section>
  );
}

export { TextSection };
