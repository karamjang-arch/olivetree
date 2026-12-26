export default { reactStrictMode: true, serverExternalPackages: ["heic-decode", "libheif-js"],
  // 탭 아이콘: 교회 주소에서만 교회 로고
  async rewrites() {
    const has = [{ type: "host", value: "(www\\.)?purduekoreanchurch\\.org" }];
    return { beforeFiles: [
      { source: "/favicon.ico", has, destination: "/church/favicon.ico" },
      { source: "/apple-touch-icon.png", has, destination: "/church/apple-icon.png" },
    ] };
  } };
