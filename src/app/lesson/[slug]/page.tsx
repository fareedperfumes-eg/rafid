/**
 * /lesson/[slug]/ — نفس صفحة الدرس الكاملة، على المسار المفرد.
 * المكوّن نفسه في lessons/[slug]؛ الاتنين بيقروا من نفس البيانات ومن نفس التبويبات.
 */
export { generateStaticParams, generateMetadata, default } from "../../lessons/[slug]/page";
