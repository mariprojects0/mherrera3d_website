/** Who Mariana is and how to write. It closes the home page and is also its own page. */
export const About = ({ page }: { page?: boolean }) => {
  const Title = page ? "h1" : "h2";
  return (
    <section id="about" className="about" data-ink="#1c1510">
      <Title>Hola!</Title>
      <div>
        <p className="lead">I&rsquo;m Mariana, a 3D motion designer from Colombia, now based in Atlanta, GA.</p>
        <p>I graduated from SCAD in November 2026 with a BFA in 3D Technical Animation. I specialise in 3D-2D product animation and title sequences: detailed props, believable materials, and motion that makes a product or a story feel real.</p>
        <p>I work in Blender and After Effects, with Maya, Substance Painter, and Unreal Engine for modeling, texturing, and environments. I&rsquo;m bilingual in English and Spanish. I played golf at SCAD, and I bring the discipline of those years as a student-athlete to every deadline: plan it, build it, finish it, ship it.</p>
      </div>
      <footer>
        <a className="mail" href="mailto:marianaherrera2003@gmail.com">marianaherrera2003@gmail.com</a>
        <p><a href="https://www.instagram.com/mherrera3d/" target="_blank" rel="noopener">Instagram</a><a href="https://www.linkedin.com/in/mariana-herrera-tovar-a6b12626a/" target="_blank" rel="noopener">LinkedIn</a></p>
      </footer>
    </section>
  );
};
