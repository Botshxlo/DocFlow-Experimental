ALTER TABLE "repositories" RENAME TO "repository";--> statement-breakpoint
ALTER TABLE "repository" DROP CONSTRAINT "repositories_githubRepoId_unique";--> statement-breakpoint
ALTER TABLE "repository" DROP CONSTRAINT "repositories_organizationId_organization_id_fk";
--> statement-breakpoint
ALTER TABLE "repository" DROP CONSTRAINT "repositories_createdBy_user_id_fk";
--> statement-breakpoint
ALTER TABLE "repository" ADD CONSTRAINT "repository_organizationId_organization_id_fk" FOREIGN KEY ("organizationId") REFERENCES "public"."organization"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "repository" ADD CONSTRAINT "repository_createdBy_user_id_fk" FOREIGN KEY ("createdBy") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "repository" ADD CONSTRAINT "repository_githubRepoId_unique" UNIQUE("githubRepoId");