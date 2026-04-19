import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const demoGraph = {
  nodes: [
    {
      id: "csv-source",
      type: "csvSource",
      label: "Customer CSV",
      position: { x: 0, y: 120 },
      config: {
        fileId: "demo-customers",
        delimiter: ",",
        hasHeader: true,
        encoding: "utf-8"
      },
      validation: { valid: true, errors: [] },
      previewMetadata: { columns: ["email", "country"], rowCount: 12, warnings: [] }
    },
    {
      id: "clean-python",
      type: "pythonCode",
      label: "Clean + Split Name",
      position: { x: 280, y: 120 },
      config: {
        code: "df.columns = [c.strip().lower() for c in df.columns]\ndf = df.dropna(subset=['email']).copy()\nname_parts = df['full_name'].fillna('').str.split(' ', n=1, expand=True)\ndf['first_name'] = name_parts[0]\ndf['last_name'] = name_parts[1].fillna('')\ndf = df"
      },
      validation: { valid: true, errors: [] },
      previewMetadata: { columns: ["first_name", "last_name"], rowCount: 10, warnings: [] }
    },
    {
      id: "aggregate-country",
      type: "aggregate",
      label: "Users by Country",
      position: { x: 560, y: 120 },
      config: {
        groupBy: ["country"],
        aggregations: [{ column: "email", op: "count", as: "user_count" }]
      },
      validation: { valid: true, errors: [] },
      previewMetadata: { columns: ["country", "user_count"], rowCount: 4, warnings: [] }
    },
    {
      id: "json-output",
      type: "jsonOutput",
      label: "JSON Result",
      position: { x: 820, y: 120 },
      config: {
        filename: "users-by-country.json"
      },
      validation: { valid: true, errors: [] },
      previewMetadata: { columns: [], rowCount: 4, warnings: [] }
    }
  ],
  edges: [
    { id: "e1", source: "csv-source", target: "clean-python" },
    { id: "e2", source: "clean-python", target: "aggregate-country" },
    { id: "e3", source: "aggregate-country", target: "json-output" }
  ],
  viewport: { x: 0, y: 0, zoom: 1 }
};

async function main() {
  const passwordHash = await bcrypt.hash("demo12345", 10);

  const user = await prisma.user.upsert({
    where: { email: "demo@pipeline.local" },
    update: {},
    create: {
      email: "demo@pipeline.local",
      name: "Demo User",
      passwordHash
    }
  });

  await prisma.fileAsset.upsert({
    where: { id: "demo-customers" },
    update: {
      userId: user.id,
      filename: "customers.csv",
      originalName: "customers.csv",
      mimeType: "text/csv",
      path: "../apps/web/public/sample-data/customers.csv",
      size: 1024
    },
    create: {
      id: "demo-customers",
      userId: user.id,
      filename: "customers.csv",
      originalName: "customers.csv",
      mimeType: "text/csv",
      path: "../apps/web/public/sample-data/customers.csv",
      size: 1024
    }
  });

  await prisma.pipeline.upsert({
    where: { id: "demo-pipeline" },
    update: {
      userId: user.id,
      name: "Customer Cleanup Pipeline",
      description: "Sample ETL flow for uploaded customer data.",
      graph: demoGraph
    },
    create: {
      id: "demo-pipeline",
      userId: user.id,
      name: "Customer Cleanup Pipeline",
      description: "Sample ETL flow for uploaded customer data.",
      graph: demoGraph
    }
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
