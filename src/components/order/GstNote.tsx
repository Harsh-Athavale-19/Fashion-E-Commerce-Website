import { formatINR } from "@/lib/format";
import { splitGst } from "@/lib/gst";
import { STORE_STATE } from "@/lib/india";
import { fromPaise, toPaise } from "@/lib/pricing";

/**
 * Shown under the Total of an order whose prices include GST.
 * Delivery inside Maharashtra = CGST + SGST, anywhere else = IGST.
 */
export default function GstNote({ tax, state }: { tax: number; state: string }) {
  const { cgst, sgst, igst } = splitGst(toPaise(tax), state);

  return (
    <div className="space-y-1 text-sm text-muted-foreground">
      <p>Includes GST of {formatINR(tax)}</p>
      <p>
        {state === STORE_STATE
          ? `CGST ${formatINR(fromPaise(cgst))} + SGST ${formatINR(fromPaise(sgst))}`
          : `IGST ${formatINR(fromPaise(igst))}`}
      </p>
    </div>
  );
}
