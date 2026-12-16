import { SellerFooter } from "./seller-footer";
import { SellerHeader } from "./seller-header";
import type { Seller } from "@/features/shop/model/seller";
import { ShopPage } from "@/ui/shop-page";

type Props = {
  seller: Seller;
  /** The page's path and query, for the language switch. */
  url: string;
  children: React.ReactNode;
};

/** Every page of a seller's: their header, the page, and the footer. */
function SellerFrame({ seller, url, children }: Props) {
  return (
    <ShopPage header={<SellerHeader seller={seller} url={url} />} footer={<SellerFooter />}>
      {children}
    </ShopPage>
  );
}

export { SellerFrame };
