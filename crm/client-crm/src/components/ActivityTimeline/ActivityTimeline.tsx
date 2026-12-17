import { IconMail, IconMessageCircle, IconNotebook, IconPhoneCall, type Icon } from '@tabler/icons-react';
import type { ClientActivity, ClientActivityType } from '../../types/client';
import { formatDate } from '../../utils/formatDate';
import styles from './ActivityTimeline.module.css';

interface Props {
	activities: ClientActivity[];
}

const ACTIVITY_ICONS: Record<ClientActivityType, Icon> = {
	call: IconPhoneCall,
	email: IconMail,
	meeting: IconMessageCircle,
	note: IconNotebook
};

export function ActivityTimeline({ activities }: Props) {
	return (
		<section className={styles.section} aria-labelledby='activity-title'>
			<h2 id='activity-title' className={styles.title}>
				Activity timeline
			</h2>

			{activities.length === 0 ? (
				<p className={styles.empty}>No activity recorded for this client yet.</p>
			) : (
				<ol className={styles.list}>
					{activities.map((activity) => {
						const ActivityIcon = ACTIVITY_ICONS[activity.type];

						return (
							<li key={activity.id} className={styles.item}>
								<div className={styles.iconWrap}>
									<ActivityIcon size={18} stroke={1.8} aria-hidden='true' />
								</div>
								<div>
									<p className={styles.itemTitle}>{activity.title}</p>
									<p className={styles.date}>{formatDate(activity.occurredAt)}</p>
									<p className={styles.description}>{activity.notes}</p>
								</div>
							</li>
						);
					})}
				</ol>
			)}
		</section>
	);
}
