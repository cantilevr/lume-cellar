"use client";

import { titleOf, type Wine } from "@/features/catalogue/model/wine";
import { ProductCard } from "@/ui/product-card";

type Props = {
  href: string;
  wine: Wine;
  eager: boolean;
};

function WineCard({ href, wine, eager }: Props) {
  return (
    <ProductCard
      href={href}
      photoUrl={wine.photoUrl}
      eager={eager}
      overline={wine.producer}
      title={titleOf(wine)}
      detail={wine.region}
    />
  );
}

export { WineCard };
