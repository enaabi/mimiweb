/** 은은하게 빛나는 물결 배경 (로그인/상태 화면용) */
export function OceanBackdrop() {
  return (
    <div className="ocean" aria-hidden="true">
      <div className="ocean-glow ocean-glow-a" />
      <div className="ocean-glow ocean-glow-b" />
      <div className="ocean-glow ocean-glow-c" />
      <div className="ocean-sparkles" />
      <svg className="ocean-waves" viewBox="0 0 1440 320" preserveAspectRatio="none">
        <path
          className="wave wave-1"
          d="M0 192c120-32 240-48 360-32s240 64 360 64 240-48 360-64 240 0 360 32v128H0z"
        />
        <path
          className="wave wave-2"
          d="M0 224c160 16 320 48 480 32s320-80 480-80 320 48 480 64v80H0z"
        />
      </svg>
    </div>
  );
}
