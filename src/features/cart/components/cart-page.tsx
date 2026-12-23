import { ShoppingCart } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { CartChanges, SendButton } from "./cart-changes";
import { CartLine } from "./cart-line";
import type { ChangeQuantity } from "./cart-quantity";
import type { Cart } from "@/features/cart/model/cart";
import { formatMoney } from "@/platform/i18n/format";
import { ButtonLink } from "@/ui/button-link";
import { CartLayout } from "@/ui/cart-layout";
import { CartSummary } from "@/ui/cart-summary";
import { EmptyState } from "@/ui/empty-state";
import { LineList } from "@/ui/line-list";
import { PageIntro } from "@/ui/page-intro";

type Props = {
  cart: Cart;
  catalogueHref: string;
  wineHref: (wineId: string) => string;
  sendLink: string;
  changeQuantity: ChangeQuantity;
};

function CartPage({ cart, catalogueHref, wineHref, sendLink, changeQuantity }: Props) {
  const t = useTranslations("cart");
  const language = useLocale();

  return (
    <>
      <PageIntro title={t("cartTitle")} />
      {cart.lines.length === 0 ? (
        <EmptyState
          icon={<ShoppingCart />}
          title={t("emptyTitle")}
          description={t("emptyBody")}
          action={
            <ButtonLink href={catalogueHref} variant="default">
              {t("seeWines")}
            </ButtonLink>
          }
        />
      ) : (
        <CartChanges>
          <CartLayout
            lines={
              <LineList>
                {cart.lines.map((line) => (
                  <CartLine
                    key={`${line.wine.id}.${line.offer.volumeMl}.${line.offer.units}`}
                    line={line}
                    wineHref={wineHref(line.wine.id)}
                    changeQuantity={changeQuantity}
                  />
                ))}
              </LineList>
            }
            summary={
              <CartSummary
                total={t("total", {
                  price: formatMoney(cart.total.cents, cart.total.currency, language),
                })}
                note={t("totalNote")}
                action={<SendButton href={sendLink}>{t("send")}</SendButton>}
              />
            }
          />
        </CartChanges>
      )}
    </>
  );
}

export { CartPage };
