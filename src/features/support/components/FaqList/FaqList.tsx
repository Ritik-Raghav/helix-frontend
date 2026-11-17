import { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ChevronDown } from 'lucide-react'
import { Collapse } from '@/components/motion/Collapse'
import type { FaqItem, FaqTopic } from '../../model/faq'
import styles from './FaqList.module.css'

function Question({ item, defaultOpen }: { item: FaqItem; defaultOpen: boolean }) {
  const [open, setOpen] = useState(defaultOpen)
  const answerId = useId()
  return (
    <li className={styles.item} data-open={open || undefined}>
      <button type="button" className={styles.question} aria-expanded={open} aria-controls={answerId} onClick={() => setOpen((value) => !value)}>
        <span>{item.question}</span>
        <ChevronDown size={18} strokeWidth={1.6} className={styles.chevron} aria-hidden />
      </button>
      <Collapse show={open}>
        <div id={answerId} className={styles.answer}>
          <p>{item.answer}</p>
          {item.link && (
            <Link to={item.link.to} className={styles.link}>
              {item.link.label}
              <ArrowRight size={14} aria-hidden />
            </Link>
          )}
        </div>
      </Collapse>
    </li>
  )
}

interface FaqListProps {
  topics: FaqTopic[]
  /** Open every answer, e.g. while searching. */
  expanded: boolean
}

/** Questions by topic, each answer folding open under its question. */
export function FaqList({ topics, expanded }: FaqListProps) {
  return (
    <div className={styles.topics}>
      {topics.map((topic) => (
        <section key={topic.id} className={styles.topic} aria-labelledby={`faq-${topic.id}`}>
          <h3 id={`faq-${topic.id}`} className={styles.topicTitle}>
            {topic.title}
          </h3>
          <ul className={styles.list}>
            {topic.items.map((item) => (
              <Question key={`${item.id}-${expanded}`} item={item} defaultOpen={expanded} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
