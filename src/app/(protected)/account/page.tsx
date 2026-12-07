import FrontendLayout from "@/components/layouts/FrontendLayout";
import BreadCrumb from "@/components/ui/BreadCrumb";
import Button from "@/components/ui/Button";
import ButtonLink from "@/components/ui/ButtonLink";
import { logout } from "@/server-actions/auth/logout";
import { getProfile } from "@/server-actions/user/getProfile";
import Link from "next/link";
import { redirect } from "next/navigation";
import { FiEdit2, FiHeart, FiLogOut, FiMapPin, FiPackage, FiUser } from "react-icons/fi";

export const dynamic = "force-dynamic";

const tiles = [
  { href: "/account/orders", icon: FiPackage, title: "My Orders", text: "Track and review your purchases" },
  { href: "/wishlist", icon: FiHeart, title: "Wishlist", text: "Styles you have saved" },
  { href: "/account/edit", icon: FiEdit2, title: "Edit Profile", text: "Update your details and address" },
];

export default async function AccountPage() {
  const userProfile = await getProfile();

  if (!userProfile) {
    redirect("/signin");
  }

  const address = userProfile.addresses[0];
  const firstName = userProfile.name.split(" ")[0];

  return (
    <FrontendLayout>
      <section className="mx-auto max-w-5xl py-12">
        <BreadCrumb items={[{ label: "Home", href: "/" }, { label: "Account" }]} />

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl font-semibold text-primary">Hello, {firstName}</h1>
            <p className="mt-2 text-muted-foreground">
              Manage your profile, orders and saved styles.
            </p>
          </div>
          {/* A server action can't be an onClick in a server component; use a form. */}
          <form action={logout}>
            <Button type="submit" variant="outline" leftIcon={<FiLogOut />}>
              Logout
            </Button>
          </form>
        </div>

        <ul className="mt-8 grid gap-4 sm:grid-cols-3">
          {tiles.map(({ href, icon: Icon, title, text }) => (
            <li key={href}>
              <Link
                href={href}
                className="flex h-full items-start gap-4 rounded-2xl border border-border bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface text-gold">
                  <Icon aria-hidden size={20} />
                </span>
                <span>
                  <span className="block font-semibold">{title}</span>
                  <span className="mt-0.5 block text-sm text-muted-foreground">{text}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          {/* Profile */}
          <div className="rounded-2xl border border-border bg-white p-6">
            <div className="mb-6 flex items-center gap-3">
              <FiUser className="text-gold" size={22} />
              <h2 className="text-xl font-semibold">Profile Information</h2>
            </div>

            <dl className="grid gap-5 sm:grid-cols-2">
              <div>
                <dt className="text-sm text-muted-foreground">Full Name</dt>
                <dd className="font-medium">{userProfile.name}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Email</dt>
                <dd className="break-all font-medium">{userProfile.email}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Phone</dt>
                <dd className="font-medium">{userProfile.phone ?? "Not provided"}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Member Since</dt>
                <dd className="font-medium">
                  {userProfile.createdAt.toLocaleDateString("en-IN", {
                    month: "long",
                    year: "numeric",
                  })}
                </dd>
              </div>
            </dl>
          </div>

          {/* Address */}
          <div className="rounded-2xl border border-border bg-white p-6">
            <div className="mb-6 flex items-center gap-3">
              <FiMapPin className="text-gold" size={22} />
              <h2 className="text-xl font-semibold">Shipping Address</h2>
            </div>

            {address ? (
              <div className="space-y-1">
                <p className="font-medium">
                  {address.firstName} {address.lastName}
                </p>
                <p>{address.street}</p>
                <p>
                  {address.city}, {address.state}
                </p>
                <p>{address.country}</p>
                {address.postalCode && <p>{address.postalCode}</p>}
                <p className="text-muted-foreground">{address.phone}</p>
              </div>
            ) : (
              <div>
                <p className="text-muted-foreground">No shipping address added yet.</p>
                <ButtonLink href="/account/edit" variant="outline" className="mt-4">
                  Add Address
                </ButtonLink>
              </div>
            )}
          </div>
        </div>
      </section>
    </FrontendLayout>
  );
}
