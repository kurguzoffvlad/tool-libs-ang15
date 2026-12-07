const {shareAll, withModuleFederationPlugin} = require('@angular-architects/module-federation/webpack');

module.exports = withModuleFederationPlugin({
	name: 'mfe1',
	filename: 'remoteEntry.js',

	exposes: {
		// Оставляем компонент, но добавляем наш модуль
		'./Component': './projects/mfe1/src/app/app.component.ts',
		'./ConfigModule': './projects/mfe1/src/app/config/config.module.ts',
		'./AppModule': './projects/mfe1/src/app/app.module.ts',
	},

	shared: {
		...shareAll({singleton: true, strictVersion: true, requiredVersion: 'auto'}),
	},
});
