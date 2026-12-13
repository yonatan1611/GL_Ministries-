const BOOK_TOPIC_LABELS_AM: Record<string, string> = {
  Discipleship: "ደቀ መዝሙርነት",
  "New Believers": "አዲስ አማኞች",
  Prayer: "ጸሎት",
  "Hearing God's Voice": "የእግዚአብሔርን ድምፅ መስማት",
  Prophetic: "ትንቢታዊ",
  "Spiritual Discernment": "መንፈሳዊ ልዩነት ማወቅ",
  Leadership: "አመራር",
  "Spiritual Maturity": "መንፈሳዊ ብስለት",
  "Holy Spirit": "መንፈስ ቅዱስ",
  Revival: "ተሃድሶ",
  "Spiritual Gifts": "መንፈሳዊ ስጦታዎች",
};

export function getBookTopicLabel(topic: string, locale: "en" | "am"): string {
  return locale === "am" ? BOOK_TOPIC_LABELS_AM[topic] ?? topic : topic;
}
