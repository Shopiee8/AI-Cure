import { useSelector } from "react-redux";
import { Outlet, useLocation } from "react-router";
import Header from "../../core/common/header/header";
import ThemeSettings from "../../core/common/theme-settings";
import Sidebar from "../../core/common/sidebar/sidebar";
import SidebarTwo from "../../core/common/sidebar-two/sidebarTwo";
import Sidebarthree from "../../core/common/sidebarthree/sidebarthree";
import ProtectedRoute from "../../components/common/ProtectedRoute";

const ProtectedFeature = () => {
  const locations = useLocation();
  const path = locations.pathname;

  const themeSettings = useSelector((state: any) => state.theme.themeSettings);
  const { miniSidebar, mobileSidebar, expandMenu } = useSelector(
    (state: any) => state.sidebarSlice
  );

  const dataLayout = themeSettings["data-layout"];
  const dataWidth = themeSettings["data-width"];
  const dataSize = themeSettings["data-size"];
  const dir = themeSettings["dir"];

  return (
    <ProtectedRoute>
      <div
        className={`
        ${
          miniSidebar || dataLayout === "mini" || dataSize === "compact"
            ? "mini-sidebar"
            : ""
        } ${dataLayout === "horizontal" ? "horizontal" : ""} ${
          dataLayout === "modern" ? "modern-layout" : ""
        } ${dataLayout === "overview" ? "modern-layout overview-1" : ""} ${
          dataWidth === "boxed" ? "container" : ""
        } ${dataSize === "compact" ? "compact-sidebar" : ""} ${
          dir === "rtl" ? "rtl" : "ltr"
        }`}
        dir={dir}
      >
        <div className="page-wrapper">
          <Header />
          <div className="page-content">
            {dataLayout === "horizontal" ? (
              <SidebarTwo />
            ) : dataLayout === "modern" ? (
              <Sidebarthree />
            ) : (
              <Sidebar />
            )}
            <div
              className={`main-content ${expandMenu ? "expand-closed" : ""} ${
                mobileSidebar ? "content-active" : ""
              }`}
            >
              <div className="page-content">
                <div className="container-fluid">
                  <Outlet />
                </div>
              </div>
            </div>
          </div>
        </div>
        <ThemeSettings />
      </div>
    </ProtectedRoute>
  );
};

export default ProtectedFeature;
