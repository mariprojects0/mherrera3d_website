/** Who Mariana is and how to write. It closes the home page and is also its own page. */
export const About = ({ page }: { page?: boolean }) => {
  const Title = page ? "h1" : "h2";
  return (
    <section id="about" className="about" data-ink="#1c1510">
      <Title>Hola!</Title>
      <div>
        <p className="lead">I&rsquo;m Mariana, a 3D motion designer from Colombia, living in Atlanta, Georgia.</p>
        <p className="lead">I like to ask &ldquo;what if.&rdquo;</p>
        <p>It&rsquo;s a small question, but it can turn an object into a story. I follow it from the first sketch to the last frame, and I care about the details that make it feel real.</p>
        <p>I love working with people who are just as curious. I listen, I try things, and I stay with an idea until it feels right.</p>
        <p>I&rsquo;d love to join a studio, and I&rsquo;m open to freelance too. If you have a &ldquo;what if&rdquo; of your own, I want to hear it.</p>
        <p className="kit">Product films, logo animations and title sequences, made with Blender, After Effects, Maya, Substance Painter and Unreal Engine. BFA in 3D Technical Animation, SCAD.</p>
      </div>
      <footer>
        <a className="mail" href="mailto:marianaherrera2003@gmail.com">marianaherrera2003@gmail.com</a>
        <p><a href="https://www.instagram.com/mherrera3d/" target="_blank" rel="noopener">Instagram</a><a href="https://www.linkedin.com/in/mariana-herrera-tovar-a6b12626a/" target="_blank" rel="noopener">LinkedIn</a></p>
      </footer>
    </section>
  );
};
