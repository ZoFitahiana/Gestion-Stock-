import { Layout } from "@/components/layout/Layout";
import { Card } from "@/components/ui/card";

export default function PlaceholderPage({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <Layout>
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl font-bold">{title}</h1>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        <Card className="p-12 text-center">
          <p className="text-muted-foreground">
            Cette section sera implémentée dans le prochain lot.
          </p>
        </Card>
      </div>
    </Layout>
  );
}
