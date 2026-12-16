import { Sheet } from "./Sheet";

export const metadata = { title: "Ciejay Fortu · Résumé preview" };

export default function Resume() {
  return (
    <>
      <h1 className="sr-only">Ciejay Fortu’s résumé</h1>
      <Sheet />
    </>
  );
}
