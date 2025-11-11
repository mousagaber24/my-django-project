import Navbar from "./Navbar";
import Footer from "./Footer";

const Layout = ({ children }) => {
  return (
    <>
      <Navbar />
      <main>{children}</main>
      <Footer /> {/* Footer عام لكل الصفحات */}
    </>
  );
};

export default Layout;
