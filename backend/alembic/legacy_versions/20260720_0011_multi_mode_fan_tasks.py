"""Expand the official community task catalog with multiple interaction modes."""

from alembic import op


revision = "20260720_0011"
down_revision = "20260720_0010"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.get_bind().exec_driver_sql(
        """
        INSERT INTO fan_tasks
            (id, community_id, created_by_user_id, title, description, task_type, status,
             reward_fan_tokens, target_post_id, validation_rule, participation_limit,
             created_at, updated_at, published_at)
        VALUES
            (
                '00000000-0000-0000-0000-000000000021',
                (SELECT id FROM communities WHERE slug = 'fanora-official'),
                '00000000-0000-0000-0000-000000000001',
                'Daily Fans Club Check-in',
                'After claiming, complete today''s check-in to earn task points while keeping your activity streak going.',
                'daily_check_in', 'published', 20, NULL,
                '{"presentation":{"catalog_key":"daily-check-in","image_url":"/img/fanora/activity-checkin.jpg","category":"daily","interaction_prompt":"Check in every day -- a 7-day streak earns extra rewards","action_url":"/community#check-in","action_label":"Check in","badge_label":"Daily interaction"}}'::json,
                NULL, NOW(), NOW(), NOW()
            ),
            (
                '00000000-0000-0000-0000-000000000020',
                (SELECT id FROM communities WHERE slug = 'fanora-official'),
                '00000000-0000-0000-0000-000000000001',
                'FEAR and DREAMS Commemorative Ticket Task',
                'Visit the concert memorial page to check in and claim FAN; the page already reserves an entry point for future NFT commemorative ticket minting.',
                'page_action', 'published', 500, NULL,
                '{"presentation":{"catalog_key":"fear-and-dreams","image_url":"/img/fanora/activity-concert.jpg","category":"event","interaction_prompt":"Leave your live memory to activate eligibility for the commemorative ticket collection","action_url":"/community/tasks/fear-and-dreams","action_label":"Go to the commemorative ticket page","badge_label":"Special task","special":true}}'::json,
                NULL, NOW(), NOW(), NOW()
            ),
            (
                '00000000-0000-0000-0000-000000000022',
                (SELECT id FROM communities WHERE slug = 'fanora-official'),
                '00000000-0000-0000-0000-000000000001',
                'Listen to the new song for 7 days straight',
                'Participate in the new-song listen-along and daily reaction interactions to complete a seven-day companion record.',
                'streak', 'paused', 120, NULL,
                '{"presentation":{"catalog_key":"new-song-listening","image_url":"/img/fanora/activity-music.jpg","category":"music","interaction_prompt":"Log your listening reactions daily to keep the playlist discussion going","action_url":"/community/creations?category=music","action_label":"View the listen-along plan","badge_label":"Streak task"}}'::json,
                NULL, NOW(), NOW(), NULL
            ),
            (
                '00000000-0000-0000-0000-000000000005',
                (SELECT id FROM communities WHERE slug = 'fanora-official'),
                '00000000-0000-0000-0000-000000000001',
                'Share the song that got you hooked',
                'After claiming the task, share the song and story that first moved you in the target post; the system confirms completion instantly.',
                'post_reply', 'published', 80, '00000000-0000-0000-0000-000000000003',
                '{"minimum_reply_length":10,"presentation":{"catalog_key":"share-your-song","image_url":"/img/fanora/activity-community.jpg","category":"discussion","interaction_prompt":"Start a conversation with a song and meet fans who share similar memories","action_url":"/community/posts/00000000-0000-0000-0000-000000000003","action_label":"Share a song","badge_label":"Community interaction"}}'::json,
                NULL, NOW(), NOW(), NOW()
            ),
            (
                '00000000-0000-0000-0000-000000000023',
                (SELECT id FROM communities WHERE slug = 'fanora-official'),
                '00000000-0000-0000-0000-000000000001',
                'Fan Story Photo & Text Collection',
                'Publish a story or co-created piece sharing a real moment from your long-term fandom.',
                'content_publish', 'published', 180, NULL,
                '{"content_categories":["story","creation"],"presentation":{"catalog_key":"fan-story","image_url":"/img/fanora/activity-community.jpg","category":"creation","interaction_prompt":"Capture fan memories in photos and text, and contribute quality content to the community","action_url":"/community/creations?composer=1","action_label":"Publish your fan story","badge_label":"Content co-creation"}}'::json,
                NULL, NOW(), NOW(), NOW()
            ),
            (
                '00000000-0000-0000-0000-000000000024',
                (SELECT id FROM communities WHERE slug = 'fanora-official'),
                '00000000-0000-0000-0000-000000000001',
                'Anniversary Wishes Co-Creation',
                'Publish an anniversary message or visual idea and complete a commemorative work together with the community.',
                'content_publish', 'published', 150, NULL,
                '{"content_categories":["creation","discussion"],"presentation":{"catalog_key":"anniversary-wishes","image_url":"/img/fanora/activity-badge.jpg","category":"creation","interaction_prompt":"Co-create anniversary content and make every wish seen","action_url":"/community/creations?composer=1","action_label":"Join the anniversary co-creation","badge_label":"Limited-time co-creation"}}'::json,
                NULL, NOW(), NOW(), NOW()
            ),
            (
                '00000000-0000-0000-0000-000000000006',
                (SELECT id FROM communities WHERE slug = 'fanora-official'),
                '00000000-0000-0000-0000-000000000001',
                'Classic Lyrics Chain',
                'Reply to the target music post with a lyric or the next line you associate with it, completing the chain with other fans.',
                'post_reply', 'published', 60, '00000000-0000-0000-0000-000000000004',
                '{"minimum_reply_length":10,"presentation":{"catalog_key":"classic-lyrics-chain","image_url":"/img/fanora/activity-music.jpg","category":"music","interaction_prompt":"Reply with a lyric and invite the next fan to continue the chain","action_url":"/community/posts/00000000-0000-0000-0000-000000000004","action_label":"Join the lyrics chain","badge_label":"Community challenge"}}'::json,
                NULL, NOW(), NOW(), NOW()
            ),
            (
                '00000000-0000-0000-0000-000000000026',
                (SELECT id FROM communities WHERE slug = 'fanora-official'),
                '00000000-0000-0000-0000-000000000001',
                'Core Fan Identity Profile',
                'Complete your fan profile and link more interaction records; automatic identity verification will open in the future.',
                'future', 'paused', 300, NULL,
                '{"presentation":{"catalog_key":"core-fan-identity","image_url":"/img/fanora/activity-badge.jpg","category":"identity","interaction_prompt":"Build out an authentic fan profile and accumulate verifiable records for identity growth","action_url":"/profile","action_label":"View identity profile","badge_label":"Identity growth"}}'::json,
                NULL, NOW(), NOW(), NULL
            ),
            (
                '00000000-0000-0000-0000-000000000027',
                (SELECT id FROM communities WHERE slug = 'fanora-official'),
                '00000000-0000-0000-0000-000000000001',
                'City Fan Meetup Check-in',
                'Reserves location and on-site proof verification for offline events; once open, you can claim event points.',
                'event_check_in', 'paused', 300, NULL,
                '{"presentation":{"catalog_key":"city-checkin","image_url":"/img/fanora/activity-checkin.jpg","category":"event","interaction_prompt":"Meet up in person and leave a record of your city fan event","action_url":"/community/tasks","action_label":"Waiting for the event to open","badge_label":"Offline event"}}'::json,
                NULL, NOW(), NOW(), NULL
            ),
            (
                '00000000-0000-0000-0000-000000000028',
                (SELECT id FROM communities WHERE slug = 'fanora-official'),
                '00000000-0000-0000-0000-000000000001',
                'Anniversary Limited Badge Unlock',
                'Reserves an eligibility task for the anniversary on-chain collectible; currently shows the event rules and a future claim entry point.',
                'future', 'paused', 100, NULL,
                '{"presentation":{"catalog_key":"anniversary-badge","image_url":"/img/fanora/activity-badge.jpg","category":"special","interaction_prompt":"Keep participating in the community to build eligibility for the future anniversary collectible","action_url":"/community/tasks","action_label":"View opening progress","badge_label":"Limited to 10,000","special":true}}'::json,
                10000, NOW(), NOW(), NULL
            )
        ON CONFLICT (id) DO UPDATE SET
            title = EXCLUDED.title,
            description = EXCLUDED.description,
            task_type = EXCLUDED.task_type,
            status = EXCLUDED.status,
            reward_fan_tokens = EXCLUDED.reward_fan_tokens,
            target_post_id = EXCLUDED.target_post_id,
            validation_rule = EXCLUDED.validation_rule,
            participation_limit = EXCLUDED.participation_limit,
            updated_at = NOW();
        """
    )


def downgrade() -> None:
    op.get_bind().exec_driver_sql(
        """
        DELETE FROM fan_tasks
        WHERE id IN (
            '00000000-0000-0000-0000-000000000020',
            '00000000-0000-0000-0000-000000000021',
            '00000000-0000-0000-0000-000000000022',
            '00000000-0000-0000-0000-000000000023',
            '00000000-0000-0000-0000-000000000024',
            '00000000-0000-0000-0000-000000000026',
            '00000000-0000-0000-0000-000000000027',
            '00000000-0000-0000-0000-000000000028'
        );

        UPDATE fan_tasks
        SET title = 'Write your origin story',
            description = 'After claiming the task, reply to the target post with at least 10 characters; the system confirms completion instantly.',
            reward_fan_tokens = 60,
            validation_rule = '{"minimum_reply_length":10}'::json,
            updated_at = NOW()
        WHERE id = '00000000-0000-0000-0000-000000000005';

        UPDATE fan_tasks
        SET title = 'Recommend a song on repeat',
            description = 'After claiming the task, reply to the weekly playlist post with the song title and why you recommend it.',
            reward_fan_tokens = 40,
            validation_rule = '{"minimum_reply_length":10}'::json,
            updated_at = NOW()
        WHERE id = '00000000-0000-0000-0000-000000000006';
        """
    )
