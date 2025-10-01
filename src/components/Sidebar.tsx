import Image from "next/image";
import styles from "../styles/VideoPage.module.scss";

interface SidebarProps {
  videos: Array<{
    id: string;
    title: string;
    thumbnail: string;
  }>;
  currentId: string;
  onSelect: (id: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ videos, currentId, onSelect }) => (
  <aside className={styles.sidebar}>
    <h2>Suggested Videos</h2>
    {videos
      .filter((v) => v.id !== currentId)
      .map((v) => (
        <div key={v.id} className={styles.suggestedVideo} onClick={() => onSelect(v.id)}>
          <Image src={v.thumbnail} alt={v.title} />
          <div>{v.title}</div>
        </div>
      ))}
  </aside>
);

export default Sidebar;
