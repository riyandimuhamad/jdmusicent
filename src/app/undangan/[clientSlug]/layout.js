// Personal invitations carry guest names and addresses: keep them out of search results.
export const metadata = {
  title: "Undangan pernikahan",
  robots: { index: false, follow: false },
};

export default function Layout({ children }) {
  return children;
}
