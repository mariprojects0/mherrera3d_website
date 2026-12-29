# How each product comes apart: label -> (objects by the start of their name, (right, toward you, up) as a share of its size).
# The parts go in drawing order, the ones at the back first. view: (turn, how high the camera is), in degrees.
# spread: pieces that need to stand apart from the start, by the first word of their label.
PLANS = {
    'halo': dict(frame=386, root='CTRL_DIJE', view=(28, 40), parts={
        'Backing': (['Fondo_'], (0, -.4, 0)),
        'Bail': (['Asa', 'Argolla'], (0, -.05, .24)),
        'Gold petals': (['Petalo_'], (0, 0, 0)),
        'Emeralds': (['Esmeralda_'], (0, .42, 0)),
        'Prongs': (['Garras_'], (0, .68, 0)),
        'Center': (['Centro de la flor'], (0, .86, 0)),
    }),
    'instax': dict(frame=300, root='CTRL_GIRO', skip=['Pata_203', 'Pata_535'], view=(28, 42), parts={
        'Back shell': (['Cuerpo_atras', 'Linea_tapa', 'Contador', 'Visor_', 'Pestillo', 'Tornillo_', 'Ventana_pelicula'], (0, -.6, 0)),
        'Photo': (['Foto_'], (0, -.3, .42)),
        'Frame': (['Marco', 'Ojal_', 'Ranura'], (0, -.12, 0)),
        'Front shell': (['Cuerpo_frente', 'Logo_', 'Aro_luz', 'Ocular', 'Relieve_', 'Sensor_', 'Boton'], (0, .16, 0)),
        'Flash': (['Flash_'], (.42, .5, .1)),
        'Close-up ring': (['Aro_lente', 'Close_', 'Costilla_', 'Hueco_aro'], (0, .46, 0)),
        'Lens barrel': (['Tubo_1', 'Hueco_tubo', 'Tubo_2', 'FOCO_', 'LENTE_', 'Espejo_', 'TEMP_', 'Palanca_'], (0, .74, 0)),
        'Optics': (['Anillos_', 'Cono_', 'Parpado_', 'Pupila', 'Lente', 'Vidrio'], (0, 1.0, 0)),
    }),
    'jbl': dict(frame=760, root='CTRL_GIRO', skip=['Tela_sombra'], view=(28, 42), parts={
        'Rubber back': (['Barras_'], (0, -.42, 0)),
        'Frame': (['Marco_plastico', 'Texto_', 'USB_', 'Boton_a', 'Boton_b', 'Boton_e'], (0, -.12, 0)),
        'Carabiner': (['Mosqueton_'], (0, .08, .3)),
        'Knit fabric': (['Tela'], (0, .3, 0)),
        'Buttons': (['Boton_mas', 'Boton_menos', 'Boton_play'], (0, .62, 0)),
        'Logo': (['Logo_JBL'], (0, .62, 0)),
    }),
    'coffee': dict(frame=30, spread={'Latte': (-.3, 0, 0), 'Espresso': (.3, 0, 0)}, only=['Tin_Body', 'Tin_Lid', 'Tin_Body_Espresso', 'Tin_Lid_Espresso'], off=['Sweep'], axis='up', view=(0, 16), parts={
        'Latte to espresso': (['Tin_Body'], (-.03, 0, 0)),
        'Espresso to latte': (['Tin_Body_Espresso'], (.03, 0, 0)),
        'Latte lid': (['Tin_Lid'], (-.03, 0, .3)),
        'Espresso lid': (['Tin_Lid_Espresso'], (.03, 0, .3)),
    }),
}
