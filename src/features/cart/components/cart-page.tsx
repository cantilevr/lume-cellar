import { ShoppingCart } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { CartChanges, SendButton } from "./cart-changes";
import { CartEmpty } from "./cart-empty";
import { CartLine } from "./cart-line";
import type { ChangeQuantity } from "./cart-quantity";
import type { RemoveLine } from "./cart-remove";
import type { Cart } from "@/features/cart/model/cart";
import { formatMoney } from "@/platform/i18n/format";
import { ButtonLink } from "@/ui/button-link";
import { CartLayout } from "@/ui/cart-layout";
import { CartSummary } from "@/ui/cart-summary";
import { EmptyState } from "@/ui/empty-state";
import { LineList } from "@/ui/line-list";
import { Notice } from "@/ui/notice";
import { PageIntro } from "@/ui/page-intro";

type Props = {
  cart: Cart;
  catalogueHref: string;
  wineHref: (wineId: string) => string;
  sendLink: string;
  changeQuantity: ChangeQuantity;
  removeLine: RemoveLine;
  emptyCart: () => Promise<void>;
};

function CartPage({
  cart,
  catalogueHref,
  wineHref,
  sendLink,
  changeQuantity,
  removeLine,
  emptyCart,
}: Props) {
  const t = useTranslations("cart");
  const language = useLocale();
  const notice = cart.dropped && <Notice>{t("dropped")}</Notice>;

  return (
    <>
      <PageIntro title={t("cartTitle")} />
      {cart.lines.length === 0 ? (
        <EmptyState
          notice={notice}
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
              <>
                {notice}
                <LineList>
                  {cart.lines.map((line) => (
                    <CartLine
                      key={`${line.wine.id}.${line.offer.volumeMl}.${line.offer.units}`}
                      line={line}
                      wineHref={wineHref(line.wine.id)}
                      changeQuantity={changeQuantity}
                      removeLine={removeLine}
                    />
                  ))}
                </LineList>
              </>
            }
            summary={
              <CartSummary
                total={t("total", {
                  price: formatMoney(cart.total.cents, cart.total.currency, language),
                })}
                note={t("totalNote")}
                action={
                  <>
                    <SendButton href={sendLink}>{t("send")}</SendButton>
                    <CartEmpty
                      emptyCart={emptyCart}
                      words={{ empty: t("empty"), failed: t("cartFailed") }}
                    />
                  </>
                }
              />
            }
          />
        </CartChanges>
      )}
    </>
  );
}

export { CartPage };
