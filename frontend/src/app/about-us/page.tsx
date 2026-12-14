export const metadata = { title: 'About us | HumorPHiC labs' };

export default function AboutUs() {
  return (
    <article className="lab-content">
      <div className="lab-intro">
        <img src="/bronze.png" width="96" height="96" alt="" />
        <h1>About HumorPHiC labs</h1>
        <p>We’re a robotics club building a humanoid robot. Our mechanical, electronics and software teams work together on a single prototype.</p>
      </div>
      <section className="lab-story">
        <img src="/club.png" alt="Silver HumorPHiC labs club emblem" />
        <div>
          <h2>How we build</h2>
          <p>We start with a movement, like bending a knee or closing a gripper. We model the joints, assemble the frame and compare the motion we programmed with what the sensors measure.</p>
          <a className="hp-action" href="/humorphic#journey">Follow our journey</a>
        </div>
      </section>
      <section className="lab-story">
        <img src="/logo.png" alt="Gold HumorPHiC labs emblem" />
        <div>
          <h2>Meet the team</h2>
          <p>Our members design parts, wire motors and test the code that coordinates movement. Explore the team directory or browse photos from our workbench.</p>
          <a className="hp-action" href="/humorphic#stats">Team directory</a>
          <a className="hp-action" href="/humorphic#our-work">Our work</a>
        </div>
      </section>
    </article>
  );
}
