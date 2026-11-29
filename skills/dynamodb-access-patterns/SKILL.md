---
name: dynamodb-access-patterns
description: Use when a ShopFlow service reads or writes DynamoDB (tables created by the lambda-http-service module via dynamodb_table). Covers key design, SDK v3 usage, idempotency and testing.
---

# DynamoDB access patterns

- One table per service, created by the platform module (`dynamodb_table = "<service>"`). The table name
  arrives in `TABLE_NAME`; never hard-code it. Keys are generic: `pk` / `sk` (strings).
- Model access patterns first, then keys: e.g. payment `pk = PAYMENT#<id>`, `sk = META`; refunds
  `pk = PAYMENT#<id>`, `sk = REFUND#<timestamp>`. Query by `pk` to fetch an aggregate in one call.
- Use `@aws-sdk/lib-dynamodb` `DynamoDBDocumentClient`, created once at module scope. Never `Scan` in request paths.
- Writes that must be idempotent use `ConditionExpression: 'attribute_not_exists(pk)'` and treat
  `ConditionalCheckFailedException` as "already done".
- Keep a repository module (`src/store.ts`) with an in-memory implementation for unit tests and a
  DynamoDB implementation selected when `TABLE_NAME` is set.
- IAM is granted by the module to exactly this table; do not widen it.
