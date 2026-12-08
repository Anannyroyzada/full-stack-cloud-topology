-- Demo data so a fresh local stack has something to show.
INSERT INTO boards (id, name, description, color, created_at)
VALUES
    ('11111111-1111-4111-8111-111111111111', 'Product Roadmap',
     'Prioritised product work for the next quarter.', '#0ea5e9', NOW() - INTERVAL '10 days'),
    ('22222222-2222-4222-8222-222222222222', 'Marketing Site',
     'Launch checklist and content updates for the new website.', '#22c55e', NOW() - INTERVAL '8 days'),
    ('33333333-3333-4333-8333-333333333333', 'Engineering Backlog',
     'Technical debt, reliability work and developer experience.', '#8b5cf6', NOW() - INTERVAL '6 days')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tasks (id, title, description, status, priority, board_id, due_date, completed_at, position, created_at)
VALUES
    ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1', 'Define Q4 roadmap',
     'Collect input from support, sales and engineering and publish the Q4 roadmap.',
     'IN_PROGRESS', 'HIGH', '11111111-1111-4111-8111-111111111111',
     NOW() + INTERVAL '5 days', NULL, 0, NOW() - INTERVAL '9 days'),
    ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2', 'Customer interview synthesis',
     'Summarise the last eight customer interviews into themes and opportunities.',
     'TODO', 'MEDIUM', '11111111-1111-4111-8111-111111111111',
     NOW() + INTERVAL '12 days', NULL, 0, NOW() - INTERVAL '7 days'),
    ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3', 'Ship onboarding checklist',
     'Add an in-product onboarding checklist for new workspaces.',
     'IN_REVIEW', 'URGENT', '11111111-1111-4111-8111-111111111111',
     NOW() + INTERVAL '2 days', NULL, 0, NOW() - INTERVAL '5 days'),
    ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa4', 'Publish pricing page',
     'Finalise copy and screenshots for the new pricing page.',
     'DONE', 'HIGH', '22222222-2222-4222-8222-222222222222',
     NOW() - INTERVAL '3 days', NOW() - INTERVAL '2 days', 0, NOW() - INTERVAL '14 days'),
    ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa5', 'Write launch announcement',
     'Draft the launch blog post and coordinate review with marketing.',
     'TODO', 'MEDIUM', '22222222-2222-4222-8222-222222222222',
     NOW() + INTERVAL '8 days', NULL, 0, NOW() - INTERVAL '4 days'),
    ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa6', 'Upgrade R2DBC connection pool',
     'Tune pool sizing and add connection validation for container deployments.',
     'TODO', 'LOW', '33333333-3333-4333-8333-333333333333',
     NULL, NULL, 0, NOW() - INTERVAL '3 days'),
    ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa7', 'Add request tracing',
     'Propagate correlation IDs through the API and worker.',
     'IN_PROGRESS', 'HIGH', '33333333-3333-4333-8333-333333333333',
     NOW() + INTERVAL '10 days', NULL, 0, NOW() - INTERVAL '2 days')
ON CONFLICT (id) DO NOTHING;
