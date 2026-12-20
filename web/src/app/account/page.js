import { auth, currentUser } from "@clerk/nextjs/server";
import { SignOutButton } from "@clerk/nextjs";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";

export const metadata = {
  title: "My account | Olive Table",
};

async function AccountDetails() {
  const { isAuthenticated } = await auth();

  if (!isAuthenticated) {
    redirect("/sign-in");
  }

  const user = await currentUser();

  if (!user) {
    redirect("/sign-in");
  }

  const name =
    [user.firstName, user.lastName].filter(Boolean).join(" ") ||
    user.username ||
    "Restaurant guest";

  const email =
    user.emailAddresses.find(
      (address) => address.id === user.primaryEmailAddressId
    )?.emailAddress ||
    user.emailAddresses[0]?.emailAddress ||
    "No email address";

  return (
    <section
      style={{
        width: "min(100%, 560px)",
        padding: "32px",
        border: "1px solid #dce3d5",
        borderRadius: "20px",
        background: "#ffffff",
        color: "#214b36",
      }}
    >
      <h1 style={{ marginBottom: "24px" }}>My account</h1>

      <p style={{ marginBottom: "12px" }}>
        <strong>Name:</strong> {name}
      </p>

      <p style={{ marginBottom: "24px", overflowWrap: "anywhere" }}>
        <strong>Email:</strong> {email}
      </p>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "20px",
        }}
      >
        <SignOutButton redirectUrl="/">
          <button
            type="button"
            style={{
              padding: "12px 20px",
              border: 0,
              borderRadius: "10px",
              background: "#214b36",
              color: "#ffffff",
              font: "inherit",
              cursor: "pointer",
            }}
          >
            Sign out
          </button>
        </SignOutButton>

        <Link href="/orders">My Orders</Link>

<Link href="/#menu">Back to menu</Link>
      </div>
    </section>
  );
}

export default function AccountPage() {
  return (
    <main
      style={{
        display: "grid",
        placeItems: "center",
        minHeight: "70vh",
        padding: "48px 16px",
        background: "#f8f4ec",
      }}
    >
      <Suspense fallback={<p>Loading account...</p>}>
        <AccountDetails />
      </Suspense>
    </main>
  );
}
