-- The lowongan corpus feature is retired. Its tables only backed the job-board
-- search tool; the job-scam detector and link verification never read them.
drop table if exists loker_postings cascade;
drop table if exists loker_domain_cache cascade;
drop table if exists loker_scan_runs cascade;
