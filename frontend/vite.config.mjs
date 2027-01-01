import tailwind from "@tailwindcss/vite";
const proxy=Object.fromEntries(["/api","/desk","/auth","/verify","/reset"].map(p=>[p,"http://127.0.0.1:8190"]));
export default { plugins:[tailwind()], base:"/ui/",build:{outDir:"../backend/public/ui",emptyOutDir:true,rollupOptions:{output:{manualChunks:{charts:["recharts"],syntax:["prism-react-renderer"],motion:["framer-motion"]}}}},server:{proxy}};